# Notification Subsystem Architecture

TrustLink implements a client-side notification subsystem without a dedicated WebSocket or push server. Instead, [`NotificationProvider`](../components/providers/NotificationProvider.tsx) polls vendor escrows on a 30-second interval, derives notification items from escrow history events via [`lib/notifications.ts`](../lib/notifications.ts), and reconciles read state against `localStorage`.

## Architecture & Data Flow

```mermaid
sequenceDiagram
  participant Timer as 30s Poll / Visibility Sync
  participant Provider as NotificationProvider
  participant API as getVendorEscrows()
  participant Derive as deriveNotifications()
  participant Storage as localStorage (notifications.read)
  participant UI as NotificationBell / NotificationsPage

  Timer->>Provider: Trigger fetchNotifications()
  Provider->>API: GET vendor escrows (Bearer JWT)
  API-->>Provider: Escrow[]
  Provider->>Derive: Map escrow.history events
  Derive-->>Provider: Sorted Omit<AppNotification, "read">[]
  Provider->>Storage: getReadIds()
  Storage-->>Provider: Set<string>
  Provider-->>UI: useNotifications() { notifications, unreadCount }
  UI->>Provider: markAsRead(id) / markAllAsRead()
  Provider->>Storage: saveReadIds(next)
```

## Data Schema (`AppNotification`)

Defined in [`types/index.ts`](../types/index.ts):

- `id`: Event identifier from `EscrowHistoryEvent.id`.
- `escrowId`: Associated escrow ID (`Escrow.id`).
- `escrowItem`: Human-readable item title (`Escrow.item`).
- `type`: Escrow status (`EscrowStatus`, e.g. `PENDING`, `FUNDED`, `SHIPPED`, `DISPUTED`, `COMPLETED`).
- `message`: Event description (`EscrowHistoryEvent.description`).
- `timestamp`: ISO 8601 timestamp (`EscrowHistoryEvent.timestamp`), sorted descending.
- `read`: Derived boolean (`readIds.has(event.id)`).

## Storage Keys

- `notifications.read`: JSON array of notification event IDs marked as read by the user.
- `notification.sound.enabled`: `"true"` or `"false"` preference for playing a Web Audio chime when `unreadCount` increases (managed by [`lib/notificationSound.ts`](../lib/notificationSound.ts) and `/settings/notifications`).

## Lifecycle & Polling Guards

- **Visibility & Connectivity**: Polling pauses automatically when `document.hidden` is `true` or `navigator.onLine` is `false`, and resumes when the tab becomes visible or online.
- **Session Expiry**: Listening to `SESSION_EXPIRED_EVENT` (`app:unauthorized`) and `storage` events clears in-memory notifications and stops polling immediately when the session ends.
