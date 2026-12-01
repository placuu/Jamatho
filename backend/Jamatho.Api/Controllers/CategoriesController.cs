using System.Security.Claims;
using Jamatho.Api.Data;
using Jamatho.Api.Models.DTOs;
using Jamatho.Api.Models.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Jamatho.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : BaseApiController
    {
        private readonly JamathoDbContext _context;

        public CategoriesController(JamathoDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoryDto>>> GetCategory(CancellationToken cancellationToken)
        {
            var userId = GetCurrentUserId();

            var category = await _context.Categories
                .AsNoTracking()
                .OrderBy(c => c.CategoryIndex)
                .Select(c => new CategoryDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    LessonsCount = c.Lessons.Count,
                    CategoryIndex = c.CategoryIndex,
                    CompletedLessons = userId == Guid.Empty
                        ? 0 : c.Lessons.Count(l => l.LessonProgresses.Any(lp => lp.StudentId == userId && lp.IsCompleted))
                })
                .ToListAsync(cancellationToken);

            return Ok(category);
        }


        [HttpGet("questions")]
        public async Task<ActionResult<IEnumerable<QuestionCategoryDto>>> GetQuestionCategories(CancellationToken cancellationToken)
        {
            var userId = GetCurrentUserId();

            var category = await _context.Categories
                .AsNoTracking()
                .OrderBy(c => c.CategoryIndex)
                .Select(c => new QuestionCategoryDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    CategoryIndex = c.CategoryIndex,
                    QuestionCount = c.Questions.Count(q => q.Quiz.QuizType != "TOPIC"),
                    CompletedQuestions = userId == Guid.Empty 
                        ? 0 : c.Questions.Count(q => q.Quiz.QuizType != "TOPIC" && q.StudentProgresses.Any(sp => sp.StudentId == userId && sp.IsCompleted))
                })
                .ToListAsync(cancellationToken);

            return Ok(category);
        }
    }
}