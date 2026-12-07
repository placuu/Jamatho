namespace Jamatho.Api.Models.DTOs
{
    public class QuestionCategoryDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = null!;
        public string? Description { get; set; }
        public int CategoryIndex { get; set; }
        public int QuestionCount { get; set; }
        public int CompletedQuestions { get; set; }
    }

    public class QuestionBankAnswerDto
    {
        public Guid Id { get; set; }
        public string AnswerText { get; set; } = string.Empty;
        public int SubQuestionGroup { get; set; }
    }

    public class CategoryQuestionDto
    {
        public Guid Id { get; set; }
        public int QuestionNumber { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public int Points { get; set; }
        public string QuestionType { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public string SourceTitle { get; set; } = string.Empty;
        public int? SourceYear { get; set; }
        public bool IsCompleted { get; set; }
        public List<QuestionBankAnswerDto> Answers { get; set; } = [];
    }

    public class CheckQuestionRequestDto
    {
        public List<Guid> SelectedAnswerIds { get; set; } = [];
        public List<GapAnswerInputDto> GapAnswers { get; set; } = [];
    }

    public class CheckQuestionResultDto
    {
        public bool IsCorrect { get; set; }
        public List<Guid> CorrectAnswerIds { get; set; } = [];
        public List<string> CorrectGapAnsweres { get; set; } = [];
        public string? Explanation { get; set; }
        public int EarnedXp { get; set; }
    }
}