using System.Net.Mail;
using MailKit.Security;
using MimeKit;
using MailKit.Net.Smtp;
using MailKit;

namespace Jamatho.Api.Services
{
    public interface IEmailService
    {
        Task SendPasswordResetEmailAsync(string toEmail, string resetLink, CancellationToken cancellationToken = default);
    }

    public class ConsoleEmailService : IEmailService
    {
        private readonly ILogger<ConsoleEmailService> _logger;

        public ConsoleEmailService(ILogger<ConsoleEmailService> logger)
        {
            _logger = logger;
        }

        public Task SendPasswordResetEmailAsync(string toEmail, string resetLink, CancellationToken cancellationToken = default)
        {
            _logger.LogWarning("=== RESET HASŁA DLA {Email} ===\nLink: {Link}\n===============================", toEmail, resetLink);
            return Task.CompletedTask;
        }
    }

    public class SmtpEmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public SmtpEmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendPasswordResetEmailAsync(string toEmail, string resetLink, CancellationToken cancellationToken = default)
        {
            var settings = _configuration.GetSection("EmailSettings");
            var senderName = settings["SenderName"] ?? "Jamatho";
            var senderEmail = settings["SenderEmail"] ?? "noreply@jamatho.local";
            var smtpServer = settings["SmtpServer"] ?? "localhost";
            var smtpPort = int.TryParse(settings["SmtpPort"], out var port) ? port : 1025;

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(senderName, senderEmail));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = "Jamatho - reset hasła";

            message.Body = new TextPart("html")
            {
                Text = $"""
                      <h3>Resetowanie hasła w aplikacji Jamatho</h3>
                      <p>Kliknij poniższy link, aby ustawić nowe hasło (ważny przez 30 minut):</p>
                      <p><a href="{resetLink}">Zresetuj hasło</a></p>
                      """
            };

            using (var client = new MailKit.Net.Smtp.SmtpClient())
            {
                await client.ConnectAsync(
                    smtpServer,
                    smtpPort,
                    SecureSocketOptions.None,
                    cancellationToken);

                await client.SendAsync(message, cancellationToken);
                await client.DisconnectAsync(true, cancellationToken);
            }
        }
    }
}
