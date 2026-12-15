using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Jamatho.Api.Migrations
{
    /// <inheritdoc />
    public partial class ImgaeUrlInLessons : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ImageUrl",
                table: "PracticeProblems",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImageUrl",
                table: "PracticeProblems");
        }
    }
}
