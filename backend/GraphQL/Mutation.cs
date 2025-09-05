using HotChocolate.Subscriptions;
using TodoApi.Data;
using TodoApi.Models;

namespace TodoApi.GraphQL;

public class Mutation
{
    public async Task<TodoTask> CreateTask(
        string title,
        string description,
        [Service] TodoContext context,
        [Service] ITopicEventSender eventSender)
    {
        var task = new TodoTask
        {
            Title = title,
            Description = description,
            Status = Models.TaskStatus.Pending
        };

        context.Tasks.Add(task);
        await context.SaveChangesAsync();
        
        await eventSender.SendAsync(nameof(Subscription.OnTaskCreated), task);
        
        return task;
    }

    public async Task<TodoTask> UpdateTaskStatus(
        Guid id,
        Models.TaskStatus status,
        [Service] TodoContext context,
        [Service] ITopicEventSender eventSender)
    {
        var task = await context.Tasks.FindAsync(id);
        if (task == null)
            throw new GraphQLException($"Task with ID {id} not found");

        task.Status = status;
        task.UpdatedAt = DateTime.UtcNow;
        
        await context.SaveChangesAsync();
        await eventSender.SendAsync(nameof(Subscription.OnTaskUpdated), task);
        
        return task;
    }
}