# Scaling to 1,000+ Concurrent Video Users

## The Problem

Peer-to-peer (P2P) WebRTC connections work well for 1-on-1 calls but collapse at scale. Each participant must maintain a separate media stream to every other participant, meaning N users require N*(N-1)/2 connections. At 1,000 users, that's ~500,000 connections -- impossible for any client device.

## Architecture Options

### P2P (Peer-to-Peer)

- Each client sends/receives directly to/from every other client
- **Max practical scale**: 4-6 participants
- **Pros**: Zero server media cost, lowest latency for small groups
- **Cons**: Bandwidth and CPU grow quadratically; unusable beyond ~6 users

### SFU (Selective Forwarding Unit) -- Recommended

- Each client sends one upload stream to the server; the server forwards selectively to other clients
- **Max practical scale**: Hundreds per room, thousands with cascading
- **Pros**: Linear bandwidth scaling on clients (1 upload + N-1 downloads), server can adapt quality per viewer (simulcast), sub-200ms added latency
- **Cons**: Requires media server infrastructure, server bandwidth costs

### MCU (Multipoint Conferencing Unit)

- Each client sends one stream to the server; the server decodes, composites into a single mixed stream, and sends one stream back
- **Max practical scale**: Thousands (viewers see one composite)
- **Pros**: Minimal client bandwidth (1 up + 1 down regardless of participants)
- **Cons**: High server CPU cost (transcoding per room), added latency from compositing, no individual layout control on client

## Recommended Approach: SFU with Simulcast

For 1,000+ concurrent users, an **SFU architecture with simulcast** is the standard choice used by Zoom, Google Meet, and Discord.

### How It Works

1. **Simulcast**: Each sender publishes 2-3 quality layers (e.g., 180p, 360p, 720p) simultaneously
2. **Selective forwarding**: The SFU decides which quality layer to forward to each receiver based on their bandwidth, viewport size, and whether they're the active speaker
3. **Cascading SFUs**: For rooms exceeding a single server's capacity (~200-300 users), SFU instances are chained across regions

### Server Infrastructure

```
Clients --> TURN/STUN --> Load Balancer --> SFU Cluster
                              |
                         Signaling Server (WebSocket)
                              |
                         Redis / Message Queue
                              |
                         Session Store (DB)
```

**Key components:**

- **SFU Media Servers**: mediasoup, Janus, or LiveKit (open-source); or Twilio/Agora/Vonage (managed). Each server handles 200-500 participants depending on hardware.
- **TURN/STUN Servers**: Required for NAT traversal. coturn is the standard open-source option. Deploy regionally.
- **Signaling Server**: WebSocket server for session negotiation (join/leave, SDP exchange, ICE candidates). Horizontally scalable behind a load balancer with sticky sessions or Redis pub/sub.
- **Load Balancer**: Routes clients to the nearest/least-loaded SFU. Geo-aware routing reduces latency.

### Scaling Strategy for 1,000+ Users

| Scale | Approach |
|-------|----------|
| 1-6 users | P2P (no server needed) |
| 6-200 users | Single SFU instance |
| 200-1,000 users | Multiple SFU instances with cascading |
| 1,000+ users | Regional SFU clusters + CDN for view-only participants |

### Handling Large Audiences (1,000+)

For scenarios like webinars or live events:

- **Active speakers** (up to ~50): Full SFU mesh with bidirectional audio/video
- **Viewers** (remaining 950+): Receive-only mode via SFU or HLS/DASH low-latency streaming
- **Hybrid approach**: Active participants use WebRTC via SFU; passive viewers receive an RTMP-to-HLS relay with 2-5 second latency

### Cost and Resource Estimates

- **SFU server**: 1 vCPU handles ~50-100 forwarded streams (no transcoding)
- **Bandwidth**: ~1.5 Mbps per active sender (simulcast), ~2-4 Mbps per receiver (depending on quality layers received)
- **For 1,000 users with 10 active speakers**: ~10 senders x 1.5 Mbps + 990 receivers x 1 Mbps = ~1 Gbps server egress
- **Estimated servers**: 3-5 SFU instances (e.g., 8-core machines) with horizontal autoscaling

### Recommended Open-Source Stack

| Component | Technology |
|-----------|-----------|
| SFU Media Server | LiveKit or mediasoup |
| Signaling | LiveKit built-in or custom WebSocket |
| TURN/STUN | coturn |
| Orchestration | Kubernetes with autoscaling |
| Monitoring | Prometheus + Grafana for media quality metrics |
| Client SDK | react-native-webrtc or LiveKit React Native SDK |

## Key Takeaways

1. **SFU is the industry standard** for real-time video at scale -- it balances latency, quality, and cost
2. **Simulcast is essential** -- it lets the server adapt quality per receiver without transcoding
3. **Separate active participants from viewers** -- not everyone needs bidirectional streams
4. **Deploy regionally** -- media latency is dominated by geography, not server processing
5. **Plan for graceful degradation** -- automatically reduce quality/FPS when network conditions deteriorate
