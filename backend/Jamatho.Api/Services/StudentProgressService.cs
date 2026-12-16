using Jamatho.Api.Models.Entities;
using MimeKit.Tnef;

namespace Jamatho.Api.Services
{
    public class StudentProgressService
    {
        public const int XpPerLevel = 100;

        public void UpdateStreak(Student student)
        {
            var today = DateTime.UtcNow.Date;
            var lastActivity = student.LastActivityDate?.Date;

            if (lastActivity == today)
            {
                return;
            }

            if (lastActivity == today.AddDays(-1))
            {
                student.Streak += 1;
            }
            else
            {
                student.Streak = 1;
            }

            student.LastActivityDate = DateTime.UtcNow;
        }

        public bool AddXp(Student student, int xpToAdd)
        {
            int previousLevel = student.Level;
            student.Experience += xpToAdd;
            student.Level = (student.Experience / XpPerLevel) + 1;

            return student.Level > previousLevel;
        }

        public static int GetCurrentLevelXp(int totalExperience) => totalExperience % XpPerLevel;
        public static int GetNextLevelXp() => XpPerLevel;
    }
}
