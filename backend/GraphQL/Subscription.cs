using TodoApi.Models;

namespace TodoApi.GraphQL;

public class Subscription
{
    [Subscribe]
    [Topic]
    public TodoTask OnTaskCreated([EventMessage] TodoTask task) => task;

    [Subscribe]
    [Topic]
    public TodoTask OnTaskUpdated([EventMessage] TodoTask task) => task;
}