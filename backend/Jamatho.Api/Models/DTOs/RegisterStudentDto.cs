using System.ComponentModel.DataAnnotations;

namespace Jamatho.Api.Models.DTOs
{
    public class RegisterStudentDto
    {
        [Required(ErrorMessage = "Nazwa użytkonika jest wymagana.")]
        [MinLength(3, ErrorMessage = "Nazwa użytkownika musi mieć co najmniej 3 znaków.")]
        [MaxLength(20, ErrorMessage = "Nazwa użytkownika musi mieć co najwyżej 20 znaków.")]
        public string Username { get; set; } = null!;

        [Required(ErrorMessage = "Email jest wymagane.")]
        [EmailAddress(ErrorMessage = "Podaj poprawny email.")]
        public string Email { get; set; } = null!;

        [Required(ErrorMessage = "Hasło jest wymagane.")]
        [MinLength(6, ErrorMessage = "Hasło musi mieć co najmniej 6 znaków.")]
        public string Password { get; set; } = null!;
    }
}
