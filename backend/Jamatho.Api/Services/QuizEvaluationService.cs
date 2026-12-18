using Jamatho.Api.Data;
using Jamatho.Api.Models.DTOs;
using Jamatho.Api.Models.Entities;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Jamatho.Api.Services
{
    public class QuizEvaluationService
    {
        private readonly JamathoDbContext _context;
        private readonly StudentProgressService _progressService;

        public QuizEvaluationService(JamathoDbContext context, StudentProgressService progressService)
        {
            _context = context;
            _progressService = progressService;
        }

        public async Task<QuizResultDto> EvaluateAsync(SubmitQuizRequestDto submitQuiz, Guid studentId, CancellationToken cancellationToken = default)
        {
            var questionsIds = submitQuiz.Answers.Select(a => a.QuestionId).Distinct().ToList();
            var questions = await _context.QuizQuestions
                .AsNoTracking()
                .Include(q => q.QuizAnswers)
                .Where(q => questionsIds.Contains(q.Id))
                .ToDictionaryAsync(q => q.Id, cancellationToken);

            List<QuestionResultDto> questionResults = [];
            int totalEarned = 0;
            int maxPossible = 0;

            foreach (var answer in submitQuiz.Answers)
            {
                if (!questions.TryGetValue(answer.QuestionId, out var question))
                {
                    continue;
                }

                maxPossible += question.Points;

                var correctAnswerIds = question.QuizAnswers
                    .Where(a => a.IsCorrect)
                    .Select(a => a.Id)
                    .ToHashSet();

                var selectedAnswerIds = answer.SelectedAnswers.ToHashSet();

                int pointsEarned = 0;
                bool isCorrect = false;
                List<string> correctGapAnswers = [];

                if (question.QuestionType == "GAP_FILL")
                {
                    isCorrect = EvaluateGapFill(question, answer.GapAnswers);
                    if (isCorrect)
                    {
                        pointsEarned = question.Points;
                    }

                    correctGapAnswers = question.QuizAnswers
                        .Where(a => a.IsCorrect)
                        .OrderBy(a => a.SubQuestionGroup)
                        .ThenBy(a => a.Id)
                        .Select(a => a.AnswerText)
                        .ToList();
                }
                else if (selectedAnswerIds.Count > 0 && correctAnswerIds.SetEquals(selectedAnswerIds))
                {
                    pointsEarned = question.Points;
                    isCorrect = true;
                }

                totalEarned += pointsEarned;

                questionResults.Add(new QuestionResultDto
                {
                    QuestionId = question.Id,
                    IsCorrect = isCorrect,
                    PointsEarned = pointsEarned,
                    MaxPoints = question.Points,
                    Explanation = question.Explanation,
                    SelectedAnswerIds = selectedAnswerIds.ToList(),
                    CorrectAnswerIds = correctAnswerIds.ToList(),
                    CorrectGapAnswers = correctGapAnswers.ToList()
                });
            }

            double percentage = maxPossible > 0 ? Math.Round((double)totalEarned / maxPossible * 100, 1) : 0;

            bool? isPassed = null;
            if (submitQuiz.QuizId.HasValue)
            {
                var quiz = await _context.Quizzes
                    .AsNoTracking()
                    .FirstOrDefaultAsync(q => q.Id == submitQuiz.QuizId.Value, cancellationToken);

                if (quiz != null && quiz.PassingScore > 0)
                {
                    isPassed = percentage >= quiz.PassingScore;
                }
            }

            int xpEarned = 0;
            int totalXp = 0;
            int newLevel = 1;
            bool isLevelUp = false;
            int currentStreak = 0;

            if (studentId != Guid.Empty)
            {
                var student = await _context.Students
                    .FirstOrDefaultAsync(s => s.Id == studentId, cancellationToken);

                if (student != null)
                {
                    if (submitQuiz.QuizId.HasValue)
                    {
                        var existingAttempts = await _context.QuizAttempts
                            .Include(a => a.AttemptDetails)
                            .Where(a => a.StudentId == studentId && a.QuizId == submitQuiz.QuizId.Value)
                            .ToListAsync(cancellationToken);

                        if (existingAttempts.Count > 0)
                        {
                            _context.QuizAttempts.RemoveRange(existingAttempts);
                        }

                        var newAttempt = new QuizAttempt
                        {
                            StudentId = studentId,
                            QuizId = submitQuiz.QuizId.Value,
                            Score = totalEarned,
                            TimeSpentSeconds = 0,
                            CompletedAt = DateTime.UtcNow,
                            AttemptDetails = questionResults.Select(qr => new QuizAttemptDetail
                            {
                                QuestionId = qr.QuestionId,
                                QuizAnswerId = qr.SelectedAnswerIds.FirstOrDefault() == Guid.Empty
                                    ? null
                                    : qr.SelectedAnswerIds.FirstOrDefault(),
                                AwardedPoints = qr.PointsEarned
                            }).ToList(),
                        };

                        _context.QuizAttempts.Add(newAttempt);
                    }

                    if (submitQuiz.QuizId.HasValue)
                    {
                        xpEarned = 10 + (totalEarned * 2) + (isPassed == true ? 25 : 0);
                    }
                    else
                    {
                        var correctQuestionIds = questionResults
                            .Where(qr => qr.IsCorrect)
                            .Select(qr => qr.QuestionId)
                            .Distinct()
                            .ToList();

                        if (correctQuestionIds.Count > 0)
                        {
                            var alreadyCompletedIds = await _context.StudentQuestionProgresses
                                .Where(sp => sp.StudentId == studentId && correctQuestionIds.Contains(sp.QuestionId))
                                .Select(sp => sp.QuestionId)
                                .ToListAsync(cancellationToken);

                            var newCompleted = correctQuestionIds
                                .Except(alreadyCompletedIds)
                                .Select(qId => new StudentQuestionProgress
                                {
                                    StudentId = studentId,
                                    QuestionId = qId,
                                    IsCompleted = true,
                                    CompletedAt = DateTime.UtcNow,
                                });

                            _context.StudentQuestionProgresses.AddRange(newCompleted);
                        }

                        xpEarned = totalEarned > 0 ? 5 : 1;
                    }


                    isLevelUp = _progressService.AddXp(student, xpEarned);
                    _progressService.UpdateStreak(student);

                    await _context.SaveChangesAsync(cancellationToken);

                    totalXp = student.Experience;
                    newLevel = student.Level;
                    currentStreak = student.Streak;
                }
            }

            return new QuizResultDto
            {
                TotalPointsEarned = totalEarned,
                MaxPossiblePoints = maxPossible,
                Percentage = percentage,
                IsPassed = isPassed,
                XpEarned = xpEarned,
                TotalXp = totalXp,
                IsLevelUp = isLevelUp,
                NewLevel = newLevel,
                CurrentStreak = currentStreak,
                QuestionResults = questionResults,
                CurrentLevelXp = StudentProgressService.GetCurrentLevelXp(totalXp),
                NextLevelXp = StudentProgressService.GetNextLevelXp(),
            };
        }

        public static bool EvaluateGapFill(QuizQuestion question, List<GapAnswerInputDto>? userGaps)
        {
            var correctGroups = question.QuizAnswers
                .Where(a => a.IsCorrect)
                .GroupBy(a => a.SubQuestionGroup)
                .OrderBy(g => g.Key)
                .ToList();

            int totalExpectedGaps = correctGroups.Sum(g => g.Count());
            if (userGaps == null || userGaps.Count != totalExpectedGaps)
            {
                return false;
            }

            var orderedUserValues = userGaps
                .OrderBy(g => g.GapIndex)
                .Select(g => NormalizeAnswer(g.Value))
                .ToList();

            int cursor = 0;
            foreach (var group in correctGroups)
            {
                int count = group.Count();
                var expectedSorted = group
                    .Select(a => NormalizeAnswer(a.AnswerText))
                    .OrderBy(v => v)
                    .ToList();

                var actualSorted = orderedUserValues
                    .Skip(cursor)
                    .Take(count)
                    .OrderBy(v => v)
                    .ToList();

                if (!expectedSorted.SequenceEqual(actualSorted))
                {
                    return false;
                }

                cursor += count;
            }

            return true;
        }

        private static string NormalizeAnswer(string? input)
        {
            return string.IsNullOrWhiteSpace(input)
                ? string.Empty
                : input.Trim().Replace(',', '.').ToLowerInvariant();
        }
    }
}
