## 1. Cấu trúc thư mục

```text
front_end/
├── index.html              # trang chủ
├── *.html                  # các trang chức năng và nội dung
├── template.html           # khung trang dùng chung
├── components/             # header, footer, xác thực và các thành phần tái sử dụng
├── css/
│   ├── style.css           # kiểu chung, biến màu, font và dark mode
│   └── *.css               # kiểu riêng của từng trang hoặc nhóm trang
├── images/                 # logo, biểu tượng và hình minh họa
├── js/
│   ├── config.js           # cấu hình địa chỉ API
│   ├── api.js              # giao tiếp với backend
│   ├── session.js          # trạng thái đăng nhập
│   ├── main.js             # thành phần chung và chuyển theme
│   └── *.js                # xử lý cho từng trang và nhóm chức năng
├── docs/                   # tài liệu nội bộ của front-end
└── README.md
```

## 2. Sơ đồ website (sitemap)

Các trang dự kiến của Astra. Ô bo tròn là trang chủ; các mục trong `Navbar` xuất hiện trên thanh điều hướng.

```mermaid
flowchart LR
    Home(["Home"])

    subgraph Navbar
        Problems["Problems"]
        Contests["Contests"]
        Gym["Gym"]
        Rankings["Rankings"]
        Account["Account<br/>Sign in / Sign up"]
        Guide["Guide"]
        About["About"]
    end

    Home --> Problems
    Home --> Contests
    Home --> Gym
    Home --> Rankings
    Home --> Account
    Home --> Guide
    Home --> About

    %% Problems
    Problems --> ProblemDetail["Problem - detail"]
    ProblemDetail --> Description["Description"]
    ProblemDetail --> Submissions["Submissions"]
    ProblemDetail --> Editorial["Editorial"]
    ProblemDetail --> Solutions["Solutions"]

    %% Contests
    Contests --> ContestList["Upcoming / Running / Past"]
    ContestList --> ContestDetail["Contest - detail<br/>(registration)"]
    ContestDetail --> RoundDetail["Round - detail"]
    RoundDetail --> RoundProblems["Round problems"]
    RoundDetail --> Standings["Standings"]

    %% Gym
    Gym --> GymDetail["Gym - detail"]

    %% Account
    Account --> Profile["My profile"]
    Profile --> Notifications["Notifications"]
    Profile --> Settings["Settings"]
    Profile --> History["Submissions history"]
    Profile --> Solved["Solved problems"]
    Profile --> Etc["..."]

    Rankings -.->|xem hồ sơ người chơi| Profile

    Footer["Footer<br/>Docs, Guide, About, FAQ, Contact, Report an issue<br/>Links, Social accounts"]

    classDef page fill:#f0eeff,stroke:#a48cff,stroke-width:1px,color:#333333;
    class Home,Problems,Contests,Gym,Rankings,Account,Guide,About,ProblemDetail,Description,Submissions,Editorial,Solutions,ContestList,ContestDetail,RoundDetail,RoundProblems,Standings,GymDetail,Profile,Notifications,Settings,History,Solved,Etc page;
    style Navbar fill:#fffde8,stroke:#a48cff,stroke-width:1px,color:#333333
    style Footer fill:#fff,stroke:#333,stroke-width:1px,stroke-dasharray:10 8
```

## 3. Màu sắc và font

Các màu và font dùng chung được khai báo trong `css/style.css`. Các biến `--accent`, `--accent-2` và `--accent-3` lần lượt tham chiếu màu indigo, teal và sandy. Dark mode ghi đè các biến giao diện trong `[data-theme="dark"]`; một số trang còn có CSS riêng trong `css/`.

| Biến | Màu | Dùng cho |
|---|---|---|
| `--indigo` | `#6C6CE0` | màu nhấn chính (`--accent`), nút và liên kết |
| `--teal` | `#46D18A` | màu nhấn phụ (`--accent-2`) |
| `--sandy` | `#D3AD5C` | màu nhấn thứ ba (`--accent-3`) |
| `--peach` | `#EAE1C8` | chữ và chi tiết trên nền tối |
| `--oxford` | `#1B1830` | nền footer và các bề mặt tối |
| `--orange` | `#B8544E` | cảnh báo và điểm nhấn trạng thái |

| Theme | Nền `--bg` | Nền phụ `--bg-alt` | Panel `--bg-panel` | Chữ `--text` |
|---|---|---|---|---|
| Light | `#F7F7FB` | `#EFEFF6` | `#FFFFFF` | `#14131F` |
| Dark | `#121022` | `#181530` | `#1B1830` | `#E8E6F2` |

| Biến font | Font | Dùng cho |
|---|---|---|
| `--font-display`, `--font-mono` | Space Grotesk | tiêu đề, nhãn và chữ kiểu mã |
| `--font-body` | Inter | nội dung thường |
| `--font-quote` | Fraunces | câu trích và tagline |

Theme được lưu trong `localStorage` (khóa `astra-theme`); lần đầu truy cập sẽ theo cài đặt của hệ điều hành.

---

## 4. Phân công trang (theo sơ đồ)

| Người | Trang |
|---|---|
| Bach | Home (Index), Rankings, Guide, About |
| Khiet | Docs, FAQ, Contact, Report an issue |
| Hoang Anh | achivements, forgot-password, login, notifications, profile, public-profile, register, settings, solved, submissions, common components|
| Bao | problems, problem-detail |
| Tung An | contest-standings, contest, contests, gym, gym-detail, workspace |

---


## User accounts

The login, register, password reset, own/public profile, settings, solved,
submissions, notifications, and achievements pages use the backend API via
`js/api.js`. The API base URL is in `js/config.js`. `?local=1` on a page URL
selects `http://localhost:3000` for local backend development. Serve the FE
over HTTP (for example, `python3 -m http.server 5500`) rather than opening
HTML with `file://`. Set `FRONTEND_ORIGIN=http://localhost:5500` and
`FRONTEND_URL=http://localhost:5500/` in the local backend environment.

The deployed GitHub Pages site uses the Render backend URL from `js/config.js`.
Sign-in sessions use an httpOnly cookie; the browser sends it with
`credentials: 'include'`. Do not store the session token in localStorage.
For the public profile, use `public-profile.html?u=username`; the old `?user=`
link remains accepted.
