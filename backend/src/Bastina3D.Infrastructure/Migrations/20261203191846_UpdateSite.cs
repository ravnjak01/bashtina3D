using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bastina3D.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateSite : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Sites_OsmType_OsmId",
                table: "Sites");

            migrationBuilder.DropIndex(
                name: "IX_Sites_WikidataId",
                table: "Sites");

            migrationBuilder.AddColumn<string>(
                name: "Attribution",
                table: "Models",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Format",
                table: "Models",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "License",
                table: "Models",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Media",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Sites_OsmType_OsmId",
                table: "Sites",
                columns: new[] { "OsmType", "OsmId" },
                unique: true,
                filter: "[OsmType] IS NOT NULL AND [OsmId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Sites_WikidataId",
                table: "Sites",
                column: "WikidataId",
                unique: true,
                filter: "[WikidataId] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Sites_OsmType_OsmId",
                table: "Sites");

            migrationBuilder.DropIndex(
                name: "IX_Sites_WikidataId",
                table: "Sites");

            migrationBuilder.DropColumn(
                name: "Attribution",
                table: "Models");

            migrationBuilder.DropColumn(
                name: "Format",
                table: "Models");

            migrationBuilder.DropColumn(
                name: "License",
                table: "Models");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Media");

            migrationBuilder.CreateIndex(
                name: "IX_Sites_OsmType_OsmId",
                table: "Sites",
                columns: new[] { "OsmType", "OsmId" });

            migrationBuilder.CreateIndex(
                name: "IX_Sites_WikidataId",
                table: "Sites",
                column: "WikidataId");
        }
    }
}
