using Jamatho.Api.Data;
using Jamatho.Api.Models.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Jamatho.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuestionsController : BaseApiController
    {
        private readonly JamathoDbContext _context;

        public QuestionsController(JamathoDbContext context)
        {
            _context = context;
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
                    IsCompleted = userId != Guid.Empty && qq.AttemptDetails.Any(ad =>
                        ad.QuizAttempt.StudentId == userId &&
                        ad.AwardedPoints == qq.Points),
                    Answers = qq.QuizAnswers
                        .Select(a => new QuestionBankAnswerDto
                        {
                            Id = a.Id,
                            AnswerText = a.AnswerText,
                            SubQuestionGroup = a.SubQuestionGroup
                        })
                        .ToList()
                })
                .ToListAsync();

            return Ok(questions);
        }

    }
}
