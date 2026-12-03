using System.ComponentModel.DataAnnotations;

namespace Jamatho.Api.Models.DTOs
{
    public class RegisterParentDto
    {
        [Required(ErrorMessage = "Adres e-mail jest wymagany.")]
        [EmailAddress(ErrorMessage = "Podaj poprawny adres e-mail.")]
        public string Email { get; set; } = null!;

        [Required(ErrorMessage = "Hasło jest wymagane.")]
        [MinLength(6 , ErrorMessage = "Hasło musi mieć co najmniej 8 znaków.")]
        public string Password { get; set; } = null!;

        [MaxLength(30)]
        public string? DisplayName { get; set; }
    }
}
