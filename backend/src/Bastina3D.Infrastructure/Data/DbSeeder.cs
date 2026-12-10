using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Bastina3D.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, string? webRootPath = null,CancellationToken ct = default)
    {
        await SeedSitesAsync(db, ct);
        await HeritageMediaSeed.SeedMostAsync(db, ct);
        await HeritageMediaSeed.SeedVijecnicaAsync(db, ct);

        await SeedStariMostModelAsync(db, webRootPath);

      //  await SeedVijecnicaModelAsync(db, webRootPath);

    }

    public static async Task SeedSitesAsync(AppDbContext db, CancellationToken ct = default)
    {
        foreach (var site in HeritageSiteSeed.Sites)
        {
            var exists = await db.Sites.AnyAsync(s => s.Id == site.Id || s.Slug == site.Slug, ct);
            if (!exists)
            {
                db.Sites.Add(site);
            }
        }

        await db.SaveChangesAsync(ct);


    }


    public static async Task SeedStariMostModelAsync(AppDbContext db, string? webRootPath)
    {
        var stariMost = await db.Sites
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Slug == "stari-most");

        if (stariMost is null)
            return;

        var alreadyHasModel = await db.Set<SiteModel3D>()
            .AnyAsync(m => m.SiteId == stariMost.Id);

        if (alreadyHasModel)
            return;

        const string fileName = "stari-most.glb";
        const string modelUrl = "/models/stari-most.glb";

        long? fileSize = null;
        if (!string.IsNullOrWhiteSpace(webRootPath))
        {
            var physicalPath = Path.Combine(webRootPath, "models", fileName);
            if (File.Exists(physicalPath))
                fileSize = new FileInfo(physicalPath).Length;
        }

        db.Set<SiteModel3D>().Add(new SiteModel3D
        {
            Id = SeedIds.FromKey($"SiteModel3D:{stariMost.Slug}:{fileName}"),
            SiteId = stariMost.Id,
            Url = modelUrl,
            Scale = 1.0,
            HeadingDeg = 0,
            AltitudeOffsetM = 0,
            FileSizeBytes = fileSize,
            Format = "glb",
            License = "CC BY 4.0",
            Attribution = "Autor modela"
        });
    }
           


        public static async Task SeedVijecnicaModelAsync(
    AppDbContext db,
    string? webRootPath)
    {
        var vijecnica = await db.Sites
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Slug == "vijecnica-sarajevo");

        if (vijecnica is null)
            return;

        var alreadyHasModel = await db.Set<SiteModel3D>()
            .AnyAsync(m => m.SiteId == vijecnica.Id);

        if (alreadyHasModel)
            return;

        const string fileName = "VijecnicaStara.obj";
        const string modelUrl = "/models/VijecnicaStara.obj";

        long? fileSize = null;

        if (!string.IsNullOrWhiteSpace(webRootPath))
        {
            var physicalPath = Path.Combine(
                webRootPath,
                "models",
                fileName);

            if (File.Exists(physicalPath))
                fileSize = new FileInfo(physicalPath).Length;



            Console.WriteLine($"WebRootPath: {webRootPath}");
            Console.WriteLine($"Model path: {physicalPath}");
            Console.WriteLine($"File exists: {File.Exists(physicalPath)}");
        }

        db.Set<SiteModel3D>().Add(new SiteModel3D
        {
            Id = SeedIds.FromKey(
                $"SiteModel3D:{vijecnica.Slug}:{fileName}"),

            SiteId = vijecnica.Id,
            Url = modelUrl,
            Scale = 1.0,
            HeadingDeg = 0,
            AltitudeOffsetM = 0,
            FileSizeBytes = fileSize,
            Format = "obj",
            License = "CC BY 4.0",
            Attribution = "Tarik Đapo"
        });


        await db.SaveChangesAsync();
    }
}