using TodoApi.Data;
using TodoApi.Models;

namespace TodoApi.GraphQL;

public class Query
{
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<TodoTask> GetAllTasks([Service] TodoContext context)
        => context.Tasks;
}