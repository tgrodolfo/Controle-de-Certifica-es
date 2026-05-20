namespace ControleCertificacoes.Middlewares;

public class ExceptionHandlingMiddleware : IMiddleware
{
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(ILogger<ExceptionHandlingMiddleware> logger)
    {
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        var (statusCode, message) = MapException(ex);

        if (statusCode == StatusCodes.Status500InternalServerError && ex is not InvalidOperationException)
            _logger.LogError(ex, "Erro não tratado.");

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsJsonAsync(new { error = message });
    }

    private static (int StatusCode, string Message) MapException(Exception ex) => ex switch
    {
        KeyNotFoundException keyNotFound => (StatusCodes.Status404NotFound, keyNotFound.Message),
        FileNotFoundException fileNotFound => (StatusCodes.Status404NotFound, fileNotFound.Message),
        ArgumentException arg when arg.Message.Contains("Formato de arquivo", StringComparison.OrdinalIgnoreCase)
            => (StatusCodes.Status415UnsupportedMediaType, arg.Message),
        ArgumentException arg => (StatusCodes.Status400BadRequest, arg.Message),
        InvalidOperationException inv when inv.Message.Contains("Nenhum anexo", StringComparison.OrdinalIgnoreCase)
            => (StatusCodes.Status404NotFound, inv.Message),
        InvalidOperationException inv => (StatusCodes.Status500InternalServerError, inv.Message),
        _ => (StatusCodes.Status500InternalServerError, "Erro interno do servidor.")
    };
}
