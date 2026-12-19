using System.Security.Claims;
using Jamatho.Api.Data;
using Jamatho.Api.Models.DTOs;
using Jamatho.Api.Models.Entities;
using Jamatho.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Jamatho.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuestionsController : BaseApiController
    {
        private readonly JamathoDbContext _context;
        private readonly StudentProgressService _progressService;

        public QuestionsController(JamathoDbContext context, StudentProgressService progressService)
        {
            _context = context;
            _progressService = progressService;
        }

        [HttpGet("category/{categoryId:guid}")]
        public async Task<ActionResult<IEnumerable<CategoryQuestionDto>>> GetQuestionsByCategory(Guid categoryId, CancellationToken cancellationToken)
        {
            var userId = GetCurrentUserId();

            var categoryExist = await _context.Categories.AnyAsync(c => c.Id == categoryId, cancellationToken);

            if (!categoryExist)
            {
                return NotFound(new { message = "Nie znaleziono działu." });
            }

            var questions = await _context.QuizQuestions
                .AsNoTracking()
                .Where(qq => qq.CategoryId == categoryId && qq.Quiz.QuizType != "TOPIC")
                .OrderByDescending(qq => qq.Quiz.Year)
                .ThenBy(qq => qq.Quiz.Title)
                .ThenBy(qq => qq.QuestionNumber)
                .Select(qq => new CategoryQuestionDto
                {
                    Id = qq.Id,
                    QuestionNumber = qq.QuestionNumber,
                    QuestionText = qq.QuestionText,
                    Points = qq.Points,
                    QuestionType = qq.QuestionType,
                    ImageUrl = qq.ImageUrl,
                    SourceTitle = qq.Quiz.Title,
                    SourceYear = qq.Quiz.Year,
                    IsCompleted = userId != Guid.Empty && qq.StudentProgresses.Any(sp =>
                        sp.StudentId == userId &&
                        sp.IsCompleted),
                    Answers = qq.QuizAnswers
                        .OrderBy(a => a.SubQuestionGroup)
                        .Select(a => new QuestionBankAnswerDto
                        {
                            Id = a.Id,
                            AnswerText = qq.QuestionType == "GAP_FILL" ? string.Empty : a.AnswerText,
                            SubQuestionGroup = a.SubQuestionGroup
                        })
                        .ToList()
                })
                .ToListAsync();

            return Ok(questions);
        }


        [HttpPost("{questionId:guid}/check")]
        public async Task<ActionResult<CheckQuestionResultDto>> CheckQuestion(
            Guid questionId,
            [FromBody] CheckQuestionRequestDto dto,
            CancellationToken cancellationToken)
        {
            var question = await _context.QuizQuestions
                .AsNoTracking()
                .Include(q => q.QuizAnswers)
                .FirstOrDefaultAsync(q => q.Id == questionId, cancellationToken);

            if (question == null)
            {
                return NotFound(new { message = "Nie znaleziono zadania" });
            }

            var correctAnswerIds = question.QuizAnswers
                .Where(a => a.IsCorrect)
                .Select(a => a.Id)
                .ToList();

            bool isCorrect = question.QuestionType switch
            {
                "GAP_FILL" => QuizEvaluationService.EvaluateGapFill(question, dto.GapAnswers),
                _ => correctAnswerIds.Count > 0
                     && dto.SelectedAnswerIds.Count == correctAnswerIds.Count
                     && !correctAnswerIds.Except(dto.SelectedAnswerIds).Any()
            };

            int earnedXp = 0;

            if (isCorrect)
            {
                var userId = GetCurrentUserId();

                if (userId != Guid.Empty)
                {
                    var existingProgress = await _context.StudentQuestionProgresses
                        .FirstOrDefaultAsync(sp => sp.QuestionId == questionId && sp.StudentId == userId, cancellationToken);

                    if (existingProgress == null)
                    {
                        _context.StudentQuestionProgresses.Add(new StudentQuestionProgress
                        {
                            StudentId = userId,
                            QuestionId = questionId,
                            IsCompleted = true,
                            CompletedAt = DateTime.UtcNow,
                        });

                        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == userId, cancellationToken);

                        if (student != null)
                        {
                            earnedXp = question.Points * 10;
                            _progressService.AddXp(student, earnedXp);
                        }

                        await _context.SaveChangesAsync(cancellationToken);
                    }
                }
            }

            return Ok(new CheckQuestionResultDto
            {
                IsCorrect = isCorrect,
                CorrectAnswerIds = correctAnswerIds,
                CorrectGapAnsweres = question.QuestionType == "GAP_FILL"
                ? question.QuizAnswers
                    .Where(a => a.IsCorrect)
                    .OrderBy(a => a.SubQuestionGroup)
                    .Select(a => a.AnswerText)
                    .ToList() : [],
                Explanation = question.Explanation,
                EarnedXp = earnedXp
            });
        }

        [HttpGet("random")]
        public async Task<ActionResult<List<CategoryQuestionDto>>> GetRandomQuestions([FromQuery] int count = 10)
        {
            var categoriesId = await _context.Categories.Select(c => c.Id).ToListAsync();

            var questions = await _context.QuizQuestions.Include(q => q.Quiz).Include(q => q.QuizAnswers)
                .Where(q => categoriesId.Contains(q.CategoryId)
                    && (q.Quiz.QuizType == "QUESTION_BANK" || q.Quiz.QuizType == "FULL_EXAM"))
                .OrderBy(q => EF.Functions.Random())
                .Take(count)
                .ToListAsync();

            var completedIds = new HashSet<Guid>();
            var questionIds = questions.Select(q => q.Id).ToList();
            var userId = GetCurrentUserId();

            if (userId != Guid.Empty)
            {
                completedIds = (await _context.StudentQuestionProgresses
                    .Where(p => p.StudentId == userId && questionIds.Contains(p.QuestionId) && p.IsCompleted)
                    .Select(p => p.QuestionId)
                    .ToListAsync())
                    .ToHashSet();
            }

            var result = questions.Select((q, index) => new CategoryQuestionDto
            {
                Id = q.Id,
                QuestionNumber = index + 1,
                QuestionText = q.QuestionText,
                Points = q.Points,
                QuestionType = q.QuestionType,
                ImageUrl = q.ImageUrl,
                SourceTitle = q.Quiz.Title,
                SourceYear = q.Quiz.Year,
                IsCompleted = completedIds.Contains(q.Id),
                Answers = q.QuizAnswers.Select(a => new QuestionBankAnswerDto
                {
                    Id = a.Id,
                    AnswerText = a.AnswerText,
                    SubQuestionGroup = a.SubQuestionGroup,
                }).ToList()
            }).ToList();

            return Ok(result);
        }
    }
}
