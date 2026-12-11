# Gen Peperspective

BUILD: GENPERSONIA COMMUNITY

VERSION 1 — COMPLETE COMMUNITY PLATFORM

IMPORTANT:

Build this as a complete, functional web application.

This is NOT a landing-page-only project.

The application must include:

- Public website

- User authentication

- User profiles

- Community feed

- Trending topics

- Perspective-based topic system

- Real-time discussion chats

- Direct messaging

- Notifications

- Search

- User connections

- Reporting/moderation

- Admin dashboard

- Database

- Security

- Responsive design

The application should be production-structured and modular.

==================================================

1. PRODUCT CONCEPT

==================================================

This is a community platform built around:

DISCOVERING DIFFERENT MINDS.

The platform is NOT a dating application.

It is NOT a political party platform.

It is NOT designed to tell users what opinion is correct.

Its purpose is to allow users to explore important topics through multiple perspectives and then form their own opinions.

Core philosophy:

"See the perspectives. Think for yourself."

The platform should encourage:

- curiosity

- critical thinking

- respectful discussion

- different perspectives

- evidence-based conversation

- intellectual exploration

==================================================

2. BRAND

==================================================

Working brand name:

GENPERSONIA

This is a temporary working name and should be implemented as a configurable brand constant where practical.

Primary visual direction:

Electric Violet.

Overall visual personality:

- intelligent

- modern

- futuristic

- psychological

- premium

- thoughtful

- minimal

- community-driven

Avoid:

- childish gradients

- excessive glassmorphism

- generic social-media appearance

- overly corporate appearance

The interface should feel like a premium technology platform.

==================================================

3. PUBLIC LANDING PAGE

==================================================

Create a polished landing page.

Hero:

GENPERSONIA

Headline:

"Discover minds. Explore perspectives."

Supporting text:

"A community built to help you explore ideas, understand different perspectives and discover people who make you think."

Primary CTA:

"JOIN THE COMMUNITY"

Secondary CTA:

"EXPLORE TOPICS"

Explain the concept using three steps:

01 — Discover Yourself

02 — Explore Perspectives

03 — Discover New Minds

Include a section explaining:

"One topic. Multiple perspectives. Your own conclusion."

Show a visual example of a topic with multiple perspectives.

CTA:

"EXPLORE THE COMMUNITY"

==================================================

4. AUTHENTICATION

==================================================

Implement proper authentication.

Support:

- Sign up

- Login

- Logout

- Password reset

- Session persistence

Use Supabase Authentication if available and appropriate.

Do NOT build insecure custom password authentication.

User profile should contain:

- username

- display name

- profile photo

- bio

- interests

- skills

- location (optional)

- joined date

- personality profile reference

- account status

Do not expose private personality scoring data.

==================================================

5. FUTURE PERSONALITY WEBSITE CONNECTION

==================================================

IMPORTANT:

The personality assessment is hosted on a separate website.

This community application must be architected so that a user's personality-test account can later be securely linked to this account.

DO NOT pass private personality scores through simple URL parameters.

Create a future-compatible profile structure such as:

personality_profile_id

personality_linked

personality_profile_updated_at

For V1, provide a placeholder flow:

"Connect Personality Profile"

When clicked:

"Personality profile connection will be available soon."

Do not fake the connection.

The architecture must allow a secure API/authentication integration later.

==================================================

6. HOME DASHBOARD

==================================================

After login, users should arrive at:

HOME

Layout:

Sidebar / navigation

Main content

Optional right-side discovery panel on desktop.

Navigation:

Home

Explore

Trending

Communities

Messages

Notifications

My Profile

Settings

Admin users should additionally see:

Admin Dashboard

==================================================

7. HOME FEED

==================================================

The feed should prioritize:

- featured topics

- trending topics

- recent discussions

- community posts

- interesting perspectives

Avoid making the feed a copy of Instagram.

The main focus is:

TOPICS + IDEAS + DISCUSSION.

Do NOT make follower count the primary metric.

==================================================

8. TRENDING TOPICS

==================================================

Create a dedicated:

TRENDING

page.

Display current topics created by administrators.

Each topic card should contain:

Topic title

Short description

Category

Number of perspectives

Number of active discussions

Number of participants

Publish date

Status:

Trending

New

Closing Soon

Archived

Example:

TRENDING

CJP Protest

"Explore different perspectives surrounding the ongoing discussion."

[Explore Perspectives]

==================================================

9. TOPIC SYSTEM

==================================================

Each topic is created by an administrator.

Topic structure:

Title

Description

Category

Cover image (optional)

Publish date

Archive date

Status

Perspectives

A topic may contain any number of perspectives.

DO NOT hardcode four perspectives.

The administrator decides how many perspectives a topic contains.

==================================================

10. PERSPECTIVE SYSTEM

==================================================

Every topic contains multiple perspectives.

Example:

TOPIC:

CJP Protest

PERSPECTIVES:

Human Rights Perspective

Supporters' Perspective

Counter Perspective

Critique Perspective

These names are only examples.

The administrator can create:

2 perspectives

3 perspectives

4 perspectives

5 perspectives

etc.

Each perspective contains:

Title

Description

Content

Sources

Author/Admin

Created date

Discussion chat

==================================================

11. IMPORTANT PERSPECTIVE PRINCIPLE

==================================================

Do NOT call perspectives:

"Correct Side"

"Wrong Side"

"Truth"

"False"

The platform should present perspectives neutrally.

The user decides what they think.

If an administrator publishes factual information, provide an optional source field.

Sources should be displayed clearly.

==================================================

12. TOPIC EXPERIENCE

==================================================

When a user opens a topic:

Display:

TOPIC TITLE

Description

Then:

EXPLORE PERSPECTIVES

Show perspective cards.

Example:

[Human Rights Perspective]

[Supporters' Perspective]

[Counter Perspective]

[Critique Perspective]

Each card contains:

Perspective description

Read Perspective

Join Discussion

Participant count

==================================================

13. PERSPECTIVE PAGE

==================================================

When a user opens a perspective:

Display:

Perspective title

Perspective description

Main perspective content

Sources

"Join Discussion"

Discussion participant count

The user can then enter the dedicated discussion chat.

==================================================

14. PERSPECTIVE DISCUSSION CHAT

==================================================

THIS IS A CORE FEATURE.

Do NOT implement ordinary comments here.

Each perspective has a dedicated real-time community chat.

Conceptually similar to:

WhatsApp group chat

but specifically attached to a perspective.

Example:

CJP PROTEST

Human Rights Perspective

342 participants

--------------------------------

User A:

"I think the central issue is..."

User B:

"But there is another factor..."

User C:

"Here is a source..."

--------------------------------

Message input:

"Share your thoughts..."

[Send]

==================================================

15. CHAT FEATURES

==================================================

Implement:

- real-time messages

- text messages

- timestamps

- message sender

- profile picture

- unread state

- message scrolling

- newest messages

- basic reply support if practical

- message deletion by author

- moderation deletion by admin/moderator

- report message

- basic anti-spam protection

DO NOT implement in V1:

- voice messages

- video calls

- large file sharing

- audio rooms

- massive media uploads

Keep V1 text-first to reduce infrastructure cost.

==================================================

16. CHAT SECURITY

==================================================

Users should only be able to:

- read chats they have access to

- send messages as themselves

- edit/delete their own messages where permitted

Admins/moderators can moderate messages.

Use database-level security policies.

Do not rely only on frontend restrictions.

==================================================

17. DIRECT MESSAGING

==================================================

Create a separate:

MESSAGES

section.

Users can communicate privately.

Features:

- conversation list

- one-to-one conversations

- real-time text messages

- timestamps

- unread count

- online indicator if practical

- search conversations

Do not implement group DMs in V1 unless architecture supports them cleanly.

==================================================

18. DISCOVER PEOPLE

==================================================

Create:

DISCOVER MINDS

Users can discover other community members.

Profile cards may show:

Display name

Profile photo

Bio

Interests

Skills

Personality profile summary if connected

Communities

Contributions

Do NOT automatically label people as:

"Compatible"

"Your perfect match"

or similar.

This is discovery, not matchmaking.

==================================================

19. USER PROFILE

==================================================

Profile should contain:

Profile photo

Display name

Username

Bio

Interests

Skills

Communities

Posts/discussions

Joined date

Optional personality profile

If personality profile is connected:

Display a simplified public profile.

Example:

Mind

Humanity

Creativity

Scientific Temperament

Social

Business

Do not expose the internal scoring matrix.

==================================================

20. CONNECTIONS

==================================================

Users can:

Follow users

or send a connection request.

Choose one consistent model and implement it cleanly.

Recommended:

FOLLOW

because it reduces complexity for V1.

Users can unfollow.

Do not make follower counts the central identity metric.

==================================================

21. SEARCH

==================================================

Implement global search.

Search:

Users

Topics

Perspectives

Posts

Categories

Show relevant results.

==================================================

22. NOTIFICATIONS

==================================================

Create notifications for:

- new direct message

- reply

- mention

- connection/follow

- topic activity

- moderation action

- important admin announcements

Display unread count.

==================================================

23. COMMUNITY CATEGORIES

==================================================

Create categories such as:

Science

Technology

Politics & Society

Philosophy

Business

Creativity

Culture

Education

Environment

AI

Health & Humanity

Other

The administrator can create/edit categories.

==================================================

24. POSTS

==================================================

Allow users to create community posts.

Post types:

Question

Thought

Idea

Discovery

Project

Poll

Keep the posting interface simple.

Each post supports:

Text

Optional image

Category

Reactions

Replies

Report

Save

Do NOT turn the platform into an Instagram clone.

Topics and perspective discussions should remain the central experience.

==================================================

25. REACTIONS

==================================================

Use a small reaction system.

Example:

Like

Interesting

Thought-provoking

Respect

Avoid dozens of emoji reactions.

==================================================

26. SAVED CONTENT

==================================================

Users can save:

Topics

Perspectives

Posts

Saved content should appear in:

SAVED

==================================================

27. ADMIN DASHBOARD

==================================================

Create a complete admin dashboard.

Admin navigation:

Dashboard

Topics

Perspectives

Categories

Users

Posts

Chats

Reports

Announcements

Analytics

Settings

==================================================

28. ADMIN OVERVIEW

==================================================

Dashboard statistics:

Total users

Active users

New users

Total topics

Active topics

Archived topics

Total messages

Active discussions

Reported content

==================================================

29. ADMIN TOPIC CREATION

==================================================

Create:

CREATE TOPIC

Fields:

Title

Description

Category

Cover image

Publish date

Archive date

Status

Then:

ADD PERSPECTIVE

Admin can add unlimited perspectives.

Each perspective:

Title

Short description

Main content

Sources

Display order

Status

Save

Publish

==================================================

30. TOPIC LIFECYCLE

==================================================

Topics should support:

Draft

Scheduled

Published

Archived

Deleted

Admin can archive old topics.

Archived topics should not appear in Trending.

Existing discussions should remain readable unless explicitly removed.

==================================================

31. WEEKLY TOPIC SYSTEM

==================================================

Admin should be able to publish new topics every week.

Create an admin area:

WEEKLY TOPICS

Show:

Current topics

Upcoming topics

Archived topics

Schedule topic

Feature topic

Archive topic

Do NOT automatically generate topics using AI.

The administrator controls what appears.

==================================================

32. MODERATION

==================================================

Users can report:

Posts

Comments/replies

Messages

Perspective discussions

Users

Report reasons:

Harassment

Hate

Spam

Misinformation

Threat

Illegal content

Other

==================================================

33. ADMIN MODERATION CENTER

==================================================

Show reported content.

Admin actions:

Review

Remove

Dismiss report

Warn user

Suspend user

Ban user

Restore user

Every moderation action should be recorded.

==================================================

34. USER MANAGEMENT

==================================================

Admin can:

Search users

View user

Suspend

Ban

Restore

Verify

View reports

View activity summary

Do not expose private authentication credentials.

==================================================

35. ANALYTICS

==================================================

Basic analytics only.

Show:

Topic views

Perspective views

Discussion participants

Messages

Active users

New users

Popular categories

Popular topics

Avoid storing excessive raw analytics data.

Keep infrastructure cost-conscious.

==================================================

36. DATABASE

==================================================

Use Supabase/PostgreSQL if available.

Create normalized tables approximately:

users/profiles

topics

perspectives

perspective_participants

messages

conversations

conversation_members

direct_messages

posts

post_replies

reactions

follows

notifications

categories

reports

moderation_actions

saved_items

announcements

personality_links

Do not create unnecessary tables.

Use foreign keys and indexes appropriately.

==================================================

37. REAL-TIME

==================================================

Use Supabase Realtime for:

Perspective chats

Direct messages

Unread notifications where appropriate

Do not make every part of the application real-time.

Only use realtime where it materially improves the experience.

==================================================

38. COST CONTROL

==================================================

THIS IS IMPORTANT.

Design V1 for low infrastructure cost.

Do NOT build:

Video hosting

Voice rooms

Video calls

Large file storage

Automatic AI content generation

Continuous location tracking

Excessive analytics

Background polling every few seconds

Use efficient database queries.

Use pagination for:

Messages

Posts

Topics

Users

Do not load thousands of records at once.

Use lazy loading/infinite scroll where appropriate.

==================================================

39. SECURITY

==================================================

Implement:

Authentication

Authorization

Row Level Security

Protected admin routes

Protected user data

Database policies

Input validation

Rate limiting where practical

Safe rendering of user-generated content

Basic spam protection

Never trust frontend role checks alone.

Admin privileges must be enforced server-side/database-side.

==================================================

40. RESPONSIVE DESIGN

==================================================

Desktop:

Full sidebar + main content + optional right panel.

Tablet:

Responsive two-column layout.

Mobile:

Bottom navigation or compact navigation.

Chat must feel natural on mobile.

The application should feel like a modern mobile-first community even when used on desktop.

==================================================

41. NAVIGATION

==================================================

Main navigation:

HOME

EXPLORE

TRENDING

DISCOVER MINDS

MESSAGES

NOTIFICATIONS

PROFILE

SETTINGS

Admin:

ADMIN DASHBOARD

==================================================

42. EMPTY STATES

==================================================

Every major page needs a useful empty state.

Examples:

"No conversations yet."

"No saved topics."

"No trending topics right now."

"No notifications."

Avoid blank screens.

==================================================

43. ERROR HANDLING

==================================================

Implement clear error states.

Examples:

"Something went wrong."

"Unable to load this topic."

"Message could not be sent."

"Please try again."

Do not expose technical/database errors directly to users.

==================================================

44. DESIGN SYSTEM

==================================================

Use:

Electric Violet as the primary accent.

Dark/light interface should feel premium.

Typography:

Modern, highly readable sans-serif.

Cards:

Subtle borders

Moderate radius

Clean spacing

Minimal shadows

Buttons:

Clear hierarchy.

Do not overuse gradients.

The design should feel like:

A serious platform for ideas.

Not a gaming app.

Not a generic social media template.

==================================================

45. RESPONSIBLE DESIGN

==================================================

Do NOT rank users as:

"Better humans"

"Smarter people"

"More correct people"

Personality information should never be presented as objective truth.

Use language such as:

"Your profile suggests..."

"Your responses indicate..."

Avoid:

"You are definitely..."

==================================================

46. CORE EXPERIENCE

==================================================

The most important user journey is:

SIGN UP

↓

CREATE PROFILE

↓

EXPLORE TRENDING TOPIC

↓

OPEN TOPIC

↓

SEE MULTIPLE PERSPECTIVES

↓

READ A PERSPECTIVE

↓

JOIN ITS DISCUSSION CHAT

↓

DISCUSS WITH OTHER PEOPLE

↓

DISCOVER MINDS

↓

FOLLOW INTERESTING PEOPLE

↓

RETURN FOR NEW WEEKLY TOPICS

This journey must feel extremely polished.

==================================================

47. SAMPLE DEMO CONTENT

==================================================

Create realistic demo content so the application does not look empty during development.

Example topic:

"CJP Protest"

Example perspectives:

"Human Rights Perspective"

"Supporters' Perspective"

"Counter Perspective"

"Critique Perspective"

IMPORTANT:

These are demonstration examples only.

The admin must be able to create completely different topics and perspectives.

Do not hardcode these as permanent content.

==================================================

48. ADMIN DEMO ACCOUNT

==================================================

Create development-only admin access according to the project's secure authentication setup.

Do not hardcode an insecure public admin password.

Provide a clear way for the project owner to assign an authenticated account the admin role.

==================================================

49. ARCHITECTURE

==================================================

Keep the code modular.

Separate:

UI

Authentication

Database

Question/personality integration

Community

Chat

Admin

Moderation

Notifications

Do not place the entire application inside one component.

Create reusable components.

==================================================

50. FUTURE EXPANSION

==================================================

Design the architecture so future versions can add:

Personality profile integration

Advanced personality-based discovery

Community groups

Events

Voice discussions

AI-assisted moderation

Advanced reputation

Personality evolution

Topic recommendations

Cross-topic insights

But DO NOT implement these now.

==================================================

51. FINAL ACCEPTANCE CRITERIA

==================================================

Before considering the application complete, verify:

✓ Landing page works

✓ Sign up works

✓ Login works

✓ Logout works

✓ Password reset works

✓ Profile works

✓ Home works

✓ Explore works

✓ Trending works

✓ Topics work

✓ Perspectives work

✓ Admin can create topics

✓ Admin can add unlimited perspectives

✓ Admin can edit perspectives

✓ Admin can publish topics

✓ Admin can archive topics

✓ Users can enter perspective discussions

✓ Perspective chats work in real time

✓ Users can send messages

✓ Users can receive messages

✓ Direct messaging works

✓ Notifications work

✓ Search works

✓ Users can follow others

✓ User profiles work

✓ Posts work

✓ Replies work

✓ Reactions work

✓ Saving works

✓ Reporting works

✓ Admin moderation works

✓ User suspension works

✓ Admin dashboard works

✓ Database security policies exist

✓ Mobile layout works

✓ Desktop layout works

✓ No unnecessary expensive infrastructure

✓ No video/voice infrastructure

✓ No fake personality data

✓ No fake AI functionality

✓ No broken placeholder buttons

==================================================

FINAL PRODUCT PRINCIPLE

==================================================

The platform should always reinforce:

ONE TOPIC.

MULTIPLE PERSPECTIVES.

YOUR OWN CONCLUSION.

The platform does not tell people what to think.

It gives them a place to:

DISCOVER.

QUESTION.

DISCUSS.

THINK.

CONNECT.

STOP AFTER BUILDING THE COMPLETE V1 COMMUNITY PLATFORM.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gen-peperspective.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ac4e9baf-9e29-44a8-a897-cb76d63ceeb5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
