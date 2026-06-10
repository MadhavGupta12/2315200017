# Stage 1: Priority Inbox Design

## Approach

To efficiently maintain the top 10 most important unread notifications, we use a **max-heap (priority queue)**. Each notification is assigned a **priority score** that blends:

- **Type Weight**: Placement (3) > Result (2) > Event (1)
- **Recency**: Newer notifications receive higher scores.

### Score Formula

```
score = type_weight * recency_boost
```

Where `recency_boost` maps the notification's timestamp to a 0–1 range relative to the dataset, then inverts it so newer items score higher.

### Data Structure Choice

- A **max-heap** keeps the highest-priority notification at the root.
- Insertion is **O(log n)**, and extracting the top `n` is **O(n log n)**—optimal for dynamic data.
- No database is required; the heap is maintained in memory alongside the fetched notification list.

### Handling New Notifications

- Incoming notifications are pushed into the heap with their freshly computed score.
- The top 10 list is derived by repeatedly extracting from the heap.
- This avoids re-sorting the entire dataset on every update, keeping latency minimal.
