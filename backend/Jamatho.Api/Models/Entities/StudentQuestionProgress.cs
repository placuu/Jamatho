namespace Jamatho.Api.Models.Entities
{
    public class StudentQuestionProgress
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid StudentId { get; set; }
        public Student Student { get; set; } = null!;

        public Guid QuestionId { get; set; }
        public QuizQuestion Question { get; set; } = null!;

        public bool IsCompleted { get; set; }
        public DateTime? CompletedAt { get; set; }
    }
}
