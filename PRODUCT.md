# Product Strategy — HPRIME Streaming Admin Console

## Product Positioning
The HPRIME Admin Console is a high-density, real-time command center designed explicitly to manage the **HPRIME Android Capacitor App** and **Streaming Backend Infrastructure**.

## Target Audience
System administrators, content curators, and operations leads managing mobile OTT streaming apps, user access control, push notifications, and platform maintenance.

## Core Capabilities (5-Tab Command Architecture)
1. 🎬 **Content & Hero Curation (CMS)**:
   - Featured Hero Carousel Manager (choose top trending media on the Android home screen).
   - Curated Media Rows & Custom Collection Re-ordering.
   - Stream Worker & API Health Monitoring (`content.hprime.xyz`, `stream.hprime.xyz`).
2. 👥 **User Accounts & Device Sessions**:
   - Live Searchable User Directory with Online/Banned status badges.
   - User Account Control: **Ban / Unban** toggle.
   - Active Android Device Session Inspection (model string, IP address, last seen timestamp).
   - **Force Session Revocation**: Remotely terminate active user device sessions.
3. 🔔 **Push Notification Center**:
   - Campaign Broadcaster: Real-time FCM notifications with Title, Body, Type tags (`info`, `update`, `celebration`, `warning`), and Deep Links.
   - Targeted User Dispatching.
4. 📢 **App Operations & Announcements**:
   - In-App Global Marquee Announcement Publisher.
   - Emergency Maintenance Lock Mode Switch.
   - Android App Versioning Enforcement (`min_supported_version`, `latest_version`).
5. 📊 **Platform Analytics & Health**:
   - Real-time KPIs: Active Users, Total Installs, API Latency, Upstash Redis Cache Stats.
   - Admin Audit Action Logs.

## Design System Principles
- **Impeccable Cinema Aesthetics**: Deep Obsidian (`#050507`) canvas with Crimson Accent (`#E50914`) matching Netflix / Cinema style.
- **Instant Control Feedback**: Micro-animations on action triggers, status pills, and reactive toast notifications.
- **Zero Wizard Friction**: Single-screen tabbed interface with inline edits and key-value monitors.
