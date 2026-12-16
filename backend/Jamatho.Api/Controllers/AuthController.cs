using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Jamatho.Api.Data;
using Jamatho.Api.Models.DTOs;
using Jamatho.Api.Models.Entities;
using Jamatho.Api.Services;
using Jamatho.Api.Services.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Jamatho.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : BaseApiController
    {
        private readonly JamathoDbContext _context;
        private readonly ITokenService _tokenService;
        private readonly IPasswordService _passwordService;
        private readonly StudentProgressService _progressService;
        private readonly IConfiguration _configuration; 
        private readonly IEmailService _emailService;

        public AuthController(JamathoDbContext context, ITokenService tokenService, IPasswordService passwordService, 
                StudentProgressService progressService, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _tokenService = tokenService;
            _passwordService = passwordService;
            _progressService = progressService;
            _configuration = configuration;
            _emailService = emailService;
        }

        [HttpPost("register/student")]
        public async Task<ActionResult<AuthResponseDto>> RegisterStudent([FromBody] RegisterStudentDto dto)
        {
            var emailExist = await _context.Students.AnyAsync(s => s.Email == dto.Email)
                || await _context.Parents.AnyAsync(p => p.Email == dto.Email);

            if (emailExist)
            {
                return BadRequest("Konto o podanym adresie e-mail już istnieje.");
            }

            if (await _context.Students.AnyAsync(s => s.Username == dto.Username))
            {
                return BadRequest("Podana nazwa użytkownika jest już zajęta.");
            }

            var student = new Student
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHashed = _passwordService.HashPassword(dto.Password),
                Experience = 0,
                Streak = 1,
                Level = 1,
                LastActivityDate = DateTime.UtcNow,
            };

            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            var token = _tokenService.GenerateStudentToken(student);

            return Ok(new AuthResponseDto
            {
                Id = student.Id,
                Username = student.Username,
                Email = student.Email,
                Token = token,
                Role = "Student",
                Experience = student.Experience,
                Streak = student.Streak,
                Level = student.Level,
                CurrentLevelXp = StudentProgressService.GetCurrentLevelXp(student.Experience),
    NextLevelXp = StudentProgressService.GetNextLevelXp(),
            });
        }

        [HttpPost("register/parent")]
        public async Task<ActionResult<AuthResponseDto>> RegisterParent([FromBody] RegisterParentDto dto)
        {
            var emailExist = await _context.Parents.AnyAsync(p => p.Email == dto.Email)
                || await _context.Students.AnyAsync(s => s.Email == dto.Email);

            if (emailExist)
            {
                return BadRequest("Konto o podanym adresie e-mail już istnieje.");
            }

            var parent = new Parent
            {
                Email = dto.Email,
                PasswordHashed = _passwordService.HashPassword(dto.Password),
                DisplayName = dto.DisplayName,
            };

            _context.Parents.Add(parent);
            await _context.SaveChangesAsync();

            var token = _tokenService.GenerateParenToken(parent);

            return Ok(new AuthResponseDto
            {
                Id = parent.Id,
                Username = parent.DisplayName ?? parent.Email,
                Email = parent.Email,
                Role = "Parent",
                Token = token
            });
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginDto dto)
        {
            var student = await _context.Students.FirstOrDefaultAsync(s => s.Username == dto.Username || s.Email == dto.Username);

            if (student != null)
            {
                if (!_passwordService.VerifyPassword(dto.Password, student.PasswordHashed))
                {
                    return Unauthorized("Nieprawidłowe dane logowania.");
                }

                _progressService.UpdateStreak(student);
                await _context.SaveChangesAsync();

                return Ok(new AuthResponseDto
                {
                    Id = student.Id,
                    Username = student.Username,
                    Email = student.Email,
                    Role = "Student",
                    Token = _tokenService.GenerateStudentToken(student),
                    Experience = student.Experience,
                    Streak = student.Streak,
                    Level = student.Level,
                    CurrentLevelXp = StudentProgressService.GetCurrentLevelXp(student.Experience),
                    NextLevelXp = StudentProgressService.GetNextLevelXp()
                });
            }

            var parent = await _context.Parents.FirstOrDefaultAsync(p => p.Email == dto.Username);

            if (parent != null)
            {
                if (!_passwordService.VerifyPassword(dto.Password, parent.PasswordHashed))
                {
                    return Unauthorized("Niepoprawne dane logowania.");
                }

                return Ok(new AuthResponseDto
                {
                    Id = parent.Id,
                    Email = parent.Email,
                    Username = parent.DisplayName ?? parent.Email,
                    Role = "Parent",
                    Token = _tokenService.GenerateParenToken(parent)
                });
            }

            return Unauthorized("Nieprawidłowe dane logowania.");
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto dto, CancellationToken cancellationToken)
        {
            if (dto.CurrentPassword == dto.NewPassword)
            {
                return BadRequest(new { message = "Hasła nie mogą być takie same." });
            }

            var userId = GetCurrentUserId();
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (userId == Guid.Empty)
            {
                return Unauthorized(new { message = "Nie jesteś upoważniony" });
            }

            if (role == "Parent")
            {
                var parent = await _context.Parents.FirstOrDefaultAsync(p => p.Id == userId, cancellationToken);
                if (parent == null)
                {
                    return Unauthorized(new { message = "Nie znaleziono konta użytkownika." });
                }

                if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, parent.PasswordHashed))
                {
                    return BadRequest(new { message = "Aktualne hasło jest nieprawidłowe." });
                }

                parent.PasswordHashed = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            }
            else
            {
                var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == userId, cancellationToken);
                if (student == null)
                {
                    return BadRequest(new { message = "Nie znaleziono konta użytkownika." });
                }

                if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, student.PasswordHashed))
                {
                    return BadRequest(new { message = "Aktualne hasło jest nieprawidłowe." });
                }

                student.PasswordHashed = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            }

            await _context.SaveChangesAsync(cancellationToken);
            return Ok(new { message = "Hasło zostało pomyślnie zmienione!" });
        }

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto dto, CancellationToken cancellationToken)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();

            var student = await _context.Students.FirstOrDefaultAsync(s => s.Email.ToLower() == normalizedEmail, cancellationToken);

            Parent? parent = null;
            if (student == null)
            {
                parent = await _context.Parents.FirstOrDefaultAsync(p => p.Email.ToLower() == normalizedEmail, cancellationToken);
            }

            if (student != null || parent != null)
            {
                var activeTokens = await _context.PasswordResetTokens
                    .Where(t => !t.IsUsed && t.ExpiresAt > DateTime.UtcNow &&
                    ((student != null && t.StudentId == student.Id) ||
                    (parent != null && t.ParentId == parent.Id)))
                    .ToListAsync(cancellationToken);

                foreach (var oldToken in activeTokens)
                {
                    oldToken.IsUsed = true;
                }

                var rawToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
                    .Replace("+", "-")
                    .Replace("/", "_")
                    .TrimEnd('=');

                var resetToken = new PasswordResetToken
                {
                    TokenHashed = HashToken(rawToken),
                    ExpiresAt = DateTime.UtcNow.AddMinutes(30),
                    StudentId = student?.Id,
                    ParentId = parent?.Id,
                };

                _context.PasswordResetTokens.Add(resetToken);
                await _context.SaveChangesAsync(cancellationToken);

                var frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173";
                var resetLink = $"{frontendUrl}/reset-password?token={rawToken}";

                var targetEmail = student?.Email ?? parent!.Email;
                await _emailService.SendPasswordResetEmailAsync(targetEmail, resetLink, cancellationToken);
            }

            return Ok(new { message = "Jeśli podany adres e-mail istnieje w bazie, wysłaliśmy na niego link do resetu hasła." });
        }

        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto dto, CancellationToken cancellationToken)
        {
            var incomingToken = HashToken(dto.Token);

            var resetToken = await _context.PasswordResetTokens
                .Include(t => t.Student)
                .Include(t => t.Parent)
                .FirstOrDefaultAsync(t => t.TokenHashed == incomingToken, cancellationToken);

            if (resetToken == null || resetToken.IsUsed || resetToken.ExpiresAt < DateTime.UtcNow)
            {
                return BadRequest(new { message = "Link do resetowania hasła jest nieprawidłowy lub wygasł." });
            }

            if (resetToken.Student != null)
            {
                resetToken.Student.PasswordHashed = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            }
            else if (resetToken.Parent != null)
            {
                resetToken.Parent.PasswordHashed = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            }
            else
            {
                return BadRequest(new { message = "Nie znaleziono konta powiązanego z tym tokenem." });
            }

            resetToken.IsUsed = true;
            await _context.SaveChangesAsync(cancellationToken);

            return Ok(new { message = "Hasło zostało zmienione. Możesz się teraz zalogować." });
        }

        private static string HashToken(string token)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
            return Convert.ToHexString(bytes);
        }
    }
}
