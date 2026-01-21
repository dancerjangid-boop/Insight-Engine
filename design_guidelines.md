# Design Guidelines: DueTrack - Business Dues & Reminder App

## 1. Brand Identity

**Purpose**: Empowers small business owners to track client payments and send automated reminders, eliminating manual follow-ups and reducing payment delays.

**Aesthetic Direction**: **Professional & Trustworthy** - Clean, organized, data-focused interface that inspires confidence. Think financial dashboard meets contact manager. Colors and layout communicate reliability and clarity without overwhelming non-technical users.

**Memorable Element**: The one-tap reminder action - a prominent, satisfying button that sends reminders to all due clients instantly. This is the app's hero feature and should feel powerful yet safe.

## 2. Navigation Architecture

**Root Navigation**: Bottom Tab Bar (4 tabs)

**Screens**:
- **Dashboard** (Tab 1) - Financial overview and quick stats
- **Clients** (Tab 2) - Full client list with search/filter
- **Reminders** (Tab 3) - Reminder center with action buttons
- **Profile** (Tab 4) - Settings, account, message templates

**Modal Screens**:
- Add/Edit Client Form
- Reminder Confirmation Dialog
- Login/Signup screens

## 3. Screen-by-Screen Specifications

### Login/Signup Screens (Stack-only, pre-auth)
- **Header**: None
- **Layout**: 
  - Logo/app name at top (vertically centered)
  - Google Sign-In button below
  - "Privacy Policy" and "Terms" links at bottom
  - Top inset: insets.top + Spacing.xl
  - Bottom inset: insets.bottom + Spacing.xl
- **Components**: SSO button (Google), text links

### Dashboard (Home Tab)
- **Header**: Default with "DueTrack" title, no buttons, transparent background
- **Layout**: Scrollable
  - Summary cards grid (2x2): Total Due, Total Received, Due Clients Count, Paid Clients Count
  - Recent Activity list below cards
  - Top inset: headerHeight + Spacing.xl
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components**: Stat cards with icons, list items
- **Empty State**: Show illustration when no clients exist yet (empty-dashboard.png)

### Clients (Tab 2)
- **Header**: Default with "Clients" title, search bar, "+" button (right) to add client
- **Layout**: List with filter chips at top
  - Filter chips: All, Due, Paid, Prepaid, Salary Pending, Salary Paid
  - Client list items show: Name, phone, amount due/paid, status badge
  - Top inset: Spacing.xl (header is non-transparent due to search)
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components**: Search bar, filter chips (horizontal scroll), list items, floating add button alternative
- **Empty State**: "No clients yet" illustration (empty-clients.png)
- **Interaction**: Tap client card → opens Edit Client modal

### Add/Edit Client (Modal)
- **Header**: Custom with "Cancel" (left), "Add Client" or "Edit Client" title, "Save" (right)
- **Layout**: Scrollable form
  - Fields: Name, Phone, WhatsApp Number, Total Amount, Paid Amount, Payment Type (segmented control: Due/Paid/Prepaid), Salary toggle
  - Remaining Dues auto-calculated below Paid Amount field
  - Top inset: Spacing.xl
  - Bottom inset: insets.bottom + Spacing.xl
- **Components**: Text inputs, segmented control, toggle switch, calculated field display

### Reminders (Tab 3)
- **Header**: Default with "Reminders" title, transparent
- **Layout**: Non-scrollable
  - Message template preview card at top (editable)
  - Two large action buttons: "Remind All Due Clients" and "Select Clients"
  - Stats below: "X clients have pending dues"
  - Top inset: headerHeight + Spacing.xl
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components**: Text preview card, primary/secondary buttons, stat text
- **Interaction**: Tapping action button → shows confirmation dialog with list of clients who will receive reminders

### Reminder Confirmation (Modal Dialog)
- **Layout**: Alert/dialog style
  - Title: "Send Reminders?"
  - List of client names (max 5 shown, "+X more")
  - Warning text: "SMS and WhatsApp messages will be sent"
  - Cancel and Confirm buttons
- **Components**: Dialog, button pair

### Profile (Tab 4)
- **Header**: Default with "Profile" title, transparent
- **Layout**: Scrollable
  - User info section: Avatar, name, email
  - Settings list: Edit Message Template, Data Export, Backup, Language
  - Account section (nested): Log Out, Delete Account
  - Top inset: headerHeight + Spacing.xl
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components**: Avatar, list items with icons, section headers

## 4. Color Palette

**Primary**: #2E7D32 (Forest Green) - Trustworthy, growth-oriented, money-adjacent without being cliché
**Primary Variant**: #1B5E20 (Darker green for pressed states)
**Secondary**: #FFA726 (Warm Orange) - Highlights urgent dues/actions
**Background**: #FAFAFA (Off-white)
**Surface**: #FFFFFF (White cards)
**Error**: #D32F2F (Red for overdue)
**Success**: #388E3C (Green for paid)
**Text Primary**: #212121
**Text Secondary**: #757575
**Divider**: #E0E0E0

**Status Colors**:
- Due: #FF6F00 (Orange)
- Paid: #43A047 (Green)
- Prepaid: #1E88E5 (Blue)

## 5. Typography

**Font**: Roboto (Material Design standard, professional and legible)

**Type Scale**:
- H1 (Dashboard stats): 32sp, Bold
- H2 (Screen titles): 24sp, Medium
- H3 (Section headers): 18sp, Medium
- Body: 16sp, Regular
- Caption (secondary info): 14sp, Regular
- Button: 16sp, Medium, uppercase

## 6. Assets to Generate

1. **icon.png** - App icon: Green circle with rupee/dollar symbol and checkmark
2. **splash-icon.png** - Same as icon but optimized for splash screen
3. **empty-dashboard.png** - Illustration of a clipboard with checkmarks, used when no clients exist on Dashboard
4. **empty-clients.png** - Illustration of an empty contacts book, used on Clients tab when list is empty
5. **user-avatar-default.png** - Simple business person silhouette, used as default profile avatar
6. **reminder-success.png** - Illustration of phone with sent message icon, shown after successful reminder dispatch

**Visual Style for Assets**: Minimal line-art illustrations with green accent color, professional tone, simple shapes.

## 7. Key Interaction Patterns

- All list items have subtle press feedback (light gray overlay)
- Floating action button (if used) has drop shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Confirmation dialogs always appear before destructive or bulk actions
- Status badges use color + icon for accessibility
- Primary action buttons are full-width on Reminders screen for easy tapping