var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("jamatho-postgres")
    .WithDataVolume("jamatho_postgres_data")
    .WithPgAdmin();

var jamathoDB = postgres.AddDatabase("jamathoDB");

builder.AddProject<Projects.Jamatho_Api>("jamatho-api")
    .WithReference(jamathoDB)
    .WaitFor(jamathoDB);

var mailpit = builder.AddContainer("mailpit", "axllent/mailpit")
    .WithHttpEndpoint(port: 8025, targetPort: 8025, name: "http", isProxied: false)
    .WithEndpoint(port: 1025, targetPort: 1025, name: "smtp", isProxied: false);

builder.Build().Run();
