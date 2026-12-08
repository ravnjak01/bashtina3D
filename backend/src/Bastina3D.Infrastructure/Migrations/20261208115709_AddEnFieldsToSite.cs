using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bastina3D.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddEnFieldsToSite : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DescriptionEn",
                table: "Sites",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "NameEn",
                table: "Sites",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DescriptionEn",
                table: "Sites");

            migrationBuilder.DropColumn(
                name: "NameEn",
                table: "Sites");
        }
    }
}
