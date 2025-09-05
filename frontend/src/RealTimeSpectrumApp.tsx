import React, { useState, useEffect, useRef } from 'react';
import {
  Provider,
  defaultTheme,
  View,
  Heading,
  TextField,
  TextArea,
  Button,
  ListView,
  Item,
  ActionGroup,
  Text,
  Flex,
  Well
} from '@adobe/react-spectrum';
import { createClient } from 'graphql-ws';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'PENDING' | 'COMPLETED';
}

function RealTimeSpectrumApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [connected, setConnected] = useState(false);
  const wsClientRef = useRef<any>(null);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:5100/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: '{ allTasks { id title description status } }'
        })
      });
      const data = await response.json();
      if (data.data) {
        setTasks(data.data.allTasks || []);
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    }
  };

  // Setup WebSocket subscriptions - ONLY RUN ONCE
  useEffect(() => {
    // Initial fetch
    fetchTasks();

    // Create WebSocket client only once
    const client = createClient({
      url: 'ws://localhost:5100/graphql',
      connectionParams: {},
      shouldRetry: () => true,
      retryAttempts: 5,
      on: {
        connected: () => {
          console.log('WebSocket connected');
          setConnected(true);
        },
        closed: () => {
          console.log('WebSocket disconnected');
          setConnected(false);
        },
        error: (error) => {
          console.error('WebSocket error:', error);
          setConnected(false);
        }
      }
    });

    wsClientRef.current = client;

    // Subscribe to task creation
    const unsubscribeCreate = client.subscribe(
      {
        query: `
          subscription OnTaskCreated {
            onTaskCreated {
              id
              title
              description
              status
            }
          }
        `
      },
      {
        next: (data: any) => {
          console.log('New task created:', data);
          if (data.data?.onTaskCreated) {
            setTasks(prev => {
              // Check if task already exists to avoid duplicates
              const exists = prev.some(t => t.id === data.data.onTaskCreated.id);
              if (!exists) {
                return [...prev, data.data.onTaskCreated];
              }
              return prev;
            });
          }
        },
        error: (err: any) => {
          console.error('Create subscription error:', err);
        },
        complete: () => {
          console.log('Create subscription complete');
        }
      }
    );

    // Subscribe to task updates
    const unsubscribeUpdate = client.subscribe(
      {
        query: `
          subscription OnTaskUpdated {
            onTaskUpdated {
              id
              title
              description
              status
            }
          }
        `
      },
      {
        next: (data: any) => {
          console.log('Task updated:', data);
          if (data.data?.onTaskUpdated) {
            setTasks(prev => prev.map(task => 
              task.id === data.data.onTaskUpdated.id 
                ? data.data.onTaskUpdated 
                : task
            ));
          }
        },
        error: (err: any) => {
          console.error('Update subscription error:', err);
        },
        complete: () => {
          console.log('Update subscription complete');
        }
      }
    );

    // Cleanup function - runs only on unmount
    return () => {
      console.log('Cleaning up WebSocket subscriptions');
      unsubscribeCreate();
      unsubscribeUpdate();
      client.dispose();
    };
  }, []); // Empty dependency array - only run once

  // Create task
  const handleCreateTask = async () => {
    if (!title.trim()) return;
    
    try {
      const response = await fetch('http://localhost:5100/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `mutation { 
            createTask(title: "${title.replace(/"/g, '\\"')}", description: "${description.replace(/"/g, '\\"')}") { 
              id title description status 
            } 
          }`
        })
      });
      const data = await response.json();
      
      // If WebSocket is not connected, update locally
      if (data.data?.createTask && !connected) {
        setTasks(prev => {
          const exists = prev.some(t => t.id === data.data.createTask.id);
          if (!exists) {
            return [...prev, data.data.createTask];
          }
          return prev;
        });
      }
      
      setTitle('');
      setDescription('');
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  // Toggle status
  const handleToggleStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'PENDING' ? 'COMPLETED' : 'PENDING';
    
    try {
      const response = await fetch('http://localhost:5100/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `mutation { 
            updateTaskStatus(id: "${taskId}", status: ${newStatus}) { 
              id title description status 
            } 
          }`
        })
      });
      const data = await response.json();
      
      // If WebSocket is not connected, update locally
      if (data.data?.updateTaskStatus && !connected) {
        setTasks(tasks.map(t => 
          t.id === taskId ? data.data.updateTaskStatus : t
        ));
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'PENDING');
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED');

  return (
    <Provider theme={defaultTheme}>
      <View padding="size-400" width="100%" minHeight="100vh">
        <View maxWidth="size-6000" marginX="auto">
          <Heading level={1} marginBottom="size-400">Todo List Manager</Heading>
          
          <Well marginBottom="size-400">
            <Flex direction="column" gap="size-200">
              <TextField
                label="Task Title"
                value={title}
                onChange={setTitle}
                placeholder="Enter task title"
              />
              {/* <TextArea
                label="Description"
                value={description}
                onChange={setDescription}
                placeholder="Enter task description (optional)"
                height="size-1000"
              /> */}
              <Button
                variant="cta"
                onPress={handleCreateTask}
                isDisabled={!title.trim()}
              >
                Add Task
              </Button>
            </Flex>
          </Well>

          <View marginBottom="size-400">
            <Heading level={2} marginBottom="size-200">
              Pending Tasks ({pendingTasks.length})
            </Heading>
            {pendingTasks.length > 0 ? (
              <ListView
                items={pendingTasks}
                height="size-3000"
                marginBottom="size-400"
                aria-label="Pending tasks"
              >
                {(task) => (
                  <Item key={task.id} textValue={task.title}>
                    <Flex justifyContent="space-between" alignItems="center">
                      <View flex="1">
                        <Text><strong>{task.title}</strong></Text>
                        {task.description && <Text>{task.description}</Text>}
                      </View>
                      <ActionGroup
                        onAction={() => handleToggleStatus(task.id, task.status)}
                      >
                        <Item key="complete">Complete</Item>
                      </ActionGroup>
                    </Flex>
                  </Item>
                )}
              </ListView>
            ) : (
              <Well>
                <Text>No pending tasks</Text>
              </Well>
            )}
          </View>

          <View>
            <Heading level={2} marginBottom="size-200">
              Completed Tasks ({completedTasks.length})
            </Heading>
            {completedTasks.length > 0 ? (
              <ListView
                items={completedTasks}
                height="size-3000"
                aria-label="Completed tasks"
              >
                {(task) => (
                  <Item key={task.id} textValue={task.title}>
                    <Flex justifyContent="space-between" alignItems="center">
                      <View flex="1" UNSAFE_style={{ textDecoration: 'line-through', opacity: 0.7 }}>
                        <Text><strong>{task.title}</strong></Text>
                        {task.description && <Text>{task.description}</Text>}
                      </View>
                      <ActionGroup
                        onAction={() => handleToggleStatus(task.id, task.status)}
                      >
                        <Item key="reopen">Reopen</Item>
                      </ActionGroup>
                    </Flex>
                  </Item>
                )}
              </ListView>
            ) : (
              <Well>
                <Text>No completed tasks</Text>
              </Well>
            )}
          </View>

        </View>
      </View>
    </Provider>
  );
}

export default RealTimeSpectrumApp;