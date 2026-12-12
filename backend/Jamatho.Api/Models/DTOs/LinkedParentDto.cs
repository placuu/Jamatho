namespace Jamatho.Api.Models.DTOs
{
    public class LinkedParentDto
    {
        public Guid Id { get; set; }
        public string? DisplayName { get; set; }
        public string Email { get; set; } = null!;
        public DateTime LinkedAt { get; set; }
    }
}
