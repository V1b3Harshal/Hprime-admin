# Visual Design System — HPRIME Admin Console

## Color Tokens
```css
:root {
  --bg-primary: #050505;
  --bg-surface: #0a0a0d;
  --bg-card: #121216;
  --bg-card-hover: #18181f;
  
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-active: rgba(229, 9, 20, 0.4);

  --accent-red: #E50914;
  --accent-red-hover: #B20710;
  
  --status-active: #10B981;
  --status-active-bg: rgba(16, 185, 129, 0.1);
  
  --status-warning: #F59E0B;
  --status-warning-bg: rgba(245, 158, 11, 0.1);
  
  --status-danger: #EF4444;
  --status-danger-bg: rgba(239, 68, 68, 0.1);

  --text-main: #FFFFFF;
  --text-muted: #A1A1AA;
  --text-dim: #71717A;
}
```

## Typography
- **Primary Font**: `Inter`, system-ui, sans-serif
- **Monospace Font**: `JetBrains Mono`, `Fira Code`, monospace for tokens, hashes, IP addresses & API keys
- **Heading Scale**:
  - H1: `24px` / `1.25` line-height / `font-weight: 800`
  - H2: `18px` / `1.3` line-height / `font-weight: 700`
  - Body: `14px` / `1.5` line-height / `font-weight: 400`
  - Small / Badge: `12px` / `1.4` line-height / `font-weight: 600`

## Components & Layout Rules
- **Squircle Cards**: `border-radius: 16px` with subtle backdrop blur (`backdrop-filter: blur(16px)`).
- **Control Bar**: Top sticky navbar displaying live Render Backend connection status badge + user auth profile.
- **Metric Cards**: Quick KPI grid displaying Total Users, Active Android Sessions, Maintenance Status, and Redis Cache hit rate.
- **Action Buttons**: Elevated primary buttons with smooth active scale transitions (`active:scale-[0.98]`).
