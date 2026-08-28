# EduNexus — React JS Frontend V3

Educational marketplace + LMS + virtual classroom + smart whiteboard prototype.

## Stack
- React JS 19
- React Router DOM
- Vite 6.4.3 (compatible with Node 22.11)
- Plain CSS only
- Mock data + localStorage
- No Vue / Next.js / Tailwind / backend

## Roles
- Student
- Teacher
- Admin

## Core platform
- Public landing page and featured teachers
- Teacher discovery, following and public teacher profile
- Booking / mock checkout / wallet
- Courses, assignments, content library and gamification
- Teacher creator hub, sessions, earnings and withdrawals
- Admin users, approvals, finance, commissions and security

## Virtual Classroom V3
The classroom is now a full teaching workspace instead of a single video-call page.

### Teaching modes inside the same room
- Smart Whiteboard
- Presentation / PPT teaching stage
- PDF teaching mode
- Images
- Video + Pause & Explain concept
- Screen share placeholder ready for WebRTC integration
- Live quick questions / quiz
- Student Work review

### Teacher room controls
- Teaching Focus / Split / Gallery / Teacher Focus layouts
- Content add menu
- My Teaching Library panel
- Lesson Kit / prepared activity sequence
- Teacher Backstage + Push to Class
- Class Hub for Before / During / After class
- Attendance summary and Smart Replay timeline
- In-class announcements
- Teaching Assistant / co-teacher role preview
- Waiting Room
- Breakout Rooms
- Private Student Boards
- Host controls: room lock, chat, student drawing, screen sharing, cameras
- Mute all / camera controls UI
- Recording state UI
- Raised-hands queue
- Understanding meter
- Random student classroom widget
- Presenter-only notes

### Content workflow
- Upload images with local preview
- Upload video with local playback
- Upload PDF with embedded local preview
- PPT/PPTX asset handling and presentation-stage mock
- Classroom asset library
- Switch between content types without leaving the room

## Smart Whiteboard V3
- Pen
- Highlighter
- Laser pointer
- Eraser
- Line / Arrow / Rectangle / Circle
- Text insertion
- Math text / equation insertion
- Sticky notes
- Image insertion into canvas
- Cover / reveal
- Grid / lined / white / dark backgrounds
- Color and stroke controls
- Undo / redo
- Multi-page boards
- Page thumbnails
- Add / duplicate / delete page
- Zoom controls
- Teacher/student layers UI
- Student drawing/type/move/erase permissions UI
- Auto-save status simulation
- PNG page export
- Timer
- Reward stars
- Soundboard
- Classroom games hub

## Frontend-only note
Camera/microphone streaming, real screen sharing, synchronized multi-user drawing, cloud recording, real PPT conversion, payments and persistent lesson storage require backend / realtime infrastructure. This prototype provides the React UI and local interactions ready for those integrations.

## Run on Windows
```bat
npm install
npm run dev
```

If you installed another Vite version in the same folder, clean it first:
```bat
rmdir /s /q node_modules
del /f /q package-lock.json
npm cache verify
npm install
npm run dev
```
"# manassa" 
