-- ============================================================
-- LearnSphere LMS Database
-- Import via phpMyAdmin | Password for all accounts: password123
-- ============================================================
CREATE DATABASE IF NOT EXISTS learnsphere CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learnsphere;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','instructor','student') DEFAULT 'student',
  avatar VARCHAR(255) NULL,
  bio TEXT NULL,
  is_active TINYINT(1) DEFAULT 1,
  email_verified_at TIMESTAMP NULL,
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE personal_access_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  token VARCHAR(64) UNIQUE NOT NULL,
  abilities TEXT NULL,
  last_used_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX tokenable (tokenable_type, tokenable_id)
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  icon VARCHAR(50) DEFAULT 'bi-book',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  instructor_id BIGINT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT NULL,
  short_description VARCHAR(500) NULL,
  thumbnail VARCHAR(255) NULL,
  level ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
  price DECIMAL(8,2) DEFAULT 0,
  is_free TINYINT(1) DEFAULT 1,
  is_published TINYINT(1) DEFAULT 0,
  requirements TEXT NULL,
  what_you_learn TEXT NULL,
  duration_hours INT DEFAULT 0,
  total_lessons INT DEFAULT 0,
  total_students INT DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE sections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  course_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE lessons (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  section_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  type ENUM('video','text','quiz') DEFAULT 'video',
  content LONGTEXT NULL,
  video_url VARCHAR(500) NULL,
  duration_minutes INT DEFAULT 0,
  sort_order INT DEFAULT 0,
  is_preview TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

CREATE TABLE quizzes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lesson_id BIGINT UNSIGNED NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  pass_percentage INT DEFAULT 70,
  time_limit_minutes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE quiz_questions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT UNSIGNED NOT NULL,
  question TEXT NOT NULL,
  option_a VARCHAR(500) NOT NULL,
  option_b VARCHAR(500) NOT NULL,
  option_c VARCHAR(500) NOT NULL,
  option_d VARCHAR(500) NOT NULL,
  correct_option ENUM('A','B','C','D') NOT NULL,
  explanation TEXT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE quiz_attempts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  quiz_id BIGINT UNSIGNED NOT NULL,
  score INT DEFAULT 0,
  total_questions INT DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0,
  passed TINYINT(1) DEFAULT 0,
  answers JSON NULL,
  time_taken_seconds INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE assignments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  course_id BIGINT UNSIGNED NOT NULL,
  section_id BIGINT UNSIGNED NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  instructions LONGTEXT NULL,
  due_days INT DEFAULT 7,
  max_score INT DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE SET NULL
);

CREATE TABLE assignment_submissions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id BIGINT UNSIGNED NOT NULL,
  student_id BIGINT UNSIGNED NOT NULL,
  submission_text LONGTEXT NULL,
  file_url VARCHAR(500) NULL,
  score INT NULL,
  feedback TEXT NULL,
  status ENUM('submitted','graded','returned') DEFAULT 'submitted',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  graded_at TIMESTAMP NULL,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE enrollments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  progress_percent INT DEFAULT 0,
  last_lesson_id BIGINT UNSIGNED NULL,
  certificate_issued TINYINT(1) DEFAULT 0,
  certificate_number VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_enrollment (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE lesson_progress (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  lesson_id BIGINT UNSIGNED NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  completed TINYINT(1) DEFAULT 0,
  watch_seconds INT DEFAULT 0,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_lesson_progress (student_id, lesson_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE discussions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  course_id BIGINT UNSIGNED NOT NULL,
  lesson_id BIGINT UNSIGNED NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  parent_id BIGINT UNSIGNED NULL,
  title VARCHAR(255) NULL,
  body TEXT NOT NULL,
  is_pinned TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES discussions(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NULL,
  is_read TINYINT(1) DEFAULT 0,
  data JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================ SEED DATA
INSERT INTO users (name,email,password,role,bio,email_verified_at) VALUES
('Admin User','admin@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','admin','Platform administrator',NOW()),
('Komal Gaikwad','instructor@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','instructor','Senior Software Developer with 9 years of experience in PHP, Laravel, and React.js. Passionate about teaching web development.',NOW()),
('Rahul Sharma','instructor2@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','instructor','Full-stack developer specialising in Node.js and Angular applications.',NOW()),
('Priya Student','student@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','student','Aspiring web developer from Pune.',NOW()),
('Amit Desai','amit@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','student','CS graduate looking to upskill in modern frameworks.',NOW()),
('Sneha Patil','sneha@learnsphere.com','$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','student','Freelance developer from Mumbai.',NOW());

INSERT INTO categories (name,slug,icon) VALUES
('Web Development','web-development','bi-code-slash'),
('Mobile Development','mobile-development','bi-phone'),
('Data Science','data-science','bi-graph-up'),
('Database','database','bi-database'),
('DevOps','devops','bi-cloud'),
('UI/UX Design','ui-ux','bi-palette');

INSERT INTO courses (instructor_id,category_id,title,slug,description,short_description,level,price,is_free,is_published,requirements,what_you_learn,duration_hours,total_lessons,total_students,avg_rating) VALUES
(2,1,'Complete PHP & MySQL Bootcamp','php-mysql-bootcamp','Master PHP from absolute basics to advanced concepts. Build real-world projects with MySQL database integration, OOP, PDO, and the MVC pattern.','Learn PHP & MySQL from scratch and build real-world web applications','beginner',0,1,1,'["Basic computer skills","No prior programming experience needed"]','["PHP fundamentals","MySQL database design","Object-Oriented PHP","PDO and prepared statements","Build 3 real projects","MVC architecture"]',24,48,234,4.7),
(2,1,'Laravel for Professionals','laravel-professionals','Deep dive into the Laravel framework. REST API development, Eloquent ORM, Sanctum authentication, queues, and deployment. Build a complete project from scratch.','Master Laravel with REST APIs, authentication, and real-world projects','intermediate',999,0,1,'["PHP basics required","Basic OOP knowledge","MySQL helpful"]','["Laravel routing and controllers","Eloquent ORM relationships","REST API with Sanctum","File storage and queues","Testing with PHPUnit","Production deployment"]',18,36,189,4.8),
(2,1,'React.js Complete Guide','reactjs-complete-guide','Build modern SPAs with React.js. Covers hooks, React Router, Context API, API integration, and building production-ready applications with real projects.','Build modern SPAs with React.js — hooks, routing, and API integration','intermediate',1499,0,1,'["JavaScript ES6+ required","HTML and CSS basics","No React experience needed"]','["React fundamentals and JSX","Functional components and hooks","React Router navigation","Context API for state","API integration with Axios","Build 2 complete projects"]',20,42,312,4.9),
(3,1,'Node.js & Express REST APIs','nodejs-express-apis','Build powerful backend APIs with Node.js and Express. JWT authentication, MongoDB integration, file uploads, email sending, and production deployment.','Build scalable REST APIs with Node.js, Express, and JWT auth','intermediate',1299,0,1,'["JavaScript fundamentals","Basic API knowledge"]','["Node.js fundamentals","Express.js framework","JWT authentication","MongoDB with Mongoose","Email and file handling","API security"]',16,32,156,4.6),
(3,4,'MySQL Database Mastery','mysql-database-mastery','Become proficient with MySQL. Database design, advanced queries, stored procedures, triggers, indexing, and administration.','Master MySQL from basics to advanced with real-world design','beginner',0,1,1,'["No prior database experience needed"]','["Database design and normalisation","SQL queries and JOINs","Stored procedures","Indexing and optimisation","Database administration","Backup and recovery"]',12,28,445,4.5);

INSERT INTO sections (course_id,title,sort_order) VALUES
(1,'Getting Started with PHP',1),(1,'PHP Fundamentals',2),(1,'Functions and Arrays',3),(1,'Object-Oriented PHP',4),(1,'MySQL with PHP',5),
(2,'Laravel Installation',1),(2,'Routing and Controllers',2),(2,'Eloquent ORM',3),(2,'Authentication and APIs',4),
(3,'React Basics',1),(3,'Hooks Deep Dive',2),(3,'React Router',3),(3,'State Management',4),(3,'Building Projects',5),
(4,'Node.js Fundamentals',1),(4,'Express Framework',2),(4,'Authentication',3),
(5,'SQL Basics',1),(5,'Advanced Queries',2),(5,'Performance',3);

INSERT INTO lessons (section_id,title,type,content,video_url,duration_minutes,sort_order,is_preview) VALUES
(1,'What is PHP?','video','<h2>Introduction to PHP</h2><p>PHP (Hypertext Preprocessor) is a widely-used open-source server-side scripting language. It powers over 79% of all websites.</p><h3>Why Learn PHP?</h3><ul><li>Powers WordPress, Wikipedia, Facebook (originally)</li><li>Gentle learning curve</li><li>Huge community and ecosystem</li><li>Works seamlessly with MySQL</li></ul><h3>Your First PHP Script</h3><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\n  $name = "Komal";\n  echo "Hello, $name!";\n  // Output: Hello, Komal!\n?&gt;</code></pre><p>Save as <code>index.php</code> in htdocs and visit <code>http://localhost/index.php</code></p>','https://www.youtube.com/embed/OK_JCtrrv-c',15,1,1),
(1,'Installing XAMPP','video','<h2>Setting Up XAMPP</h2><p>XAMPP bundles Apache, MySQL, and PHP — the fastest way to set up a local server on Windows.</p><h3>Steps</h3><ol><li>Download from <strong>apachefriends.org</strong></li><li>Run installer as Administrator</li><li>Select: Apache, MySQL, PHP, phpMyAdmin</li><li>Install to C:\\xampp</li><li>Open XAMPP Control Panel → Start Apache &amp; MySQL</li></ol><h3>Test your setup</h3><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php phpinfo(); ?&gt;</code></pre><p>Save as info.php and visit http://localhost/info.php</p>','https://www.youtube.com/embed/h6DEDm7C37A',20,2,1),
(1,'PHP Variables & Data Types','video','<h2>Variables and Data Types</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\n$name   = "Komal Gaikwad"; // String\n$age    = 30;               // Integer\n$gpa    = 8.75;             // Float\n$active = true;             // Boolean\n$skills = ["PHP","Laravel"]; // Array\n$empty  = null;             // NULL\n\nvar_dump($name);  // string(13) "Komal Gaikwad"\nvar_dump($age);   // int(30)\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',25,3,0),
(1,'PHP Quiz','quiz',NULL,NULL,0,4,0),
(2,'Control Structures','video','<h2>Control Structures</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\n$score = 85;\nif ($score >= 90)      { echo "A"; }\nelseif ($score >= 80)  { echo "B"; }\nelse                   { echo "F"; }\n\n// Loops\nforeach (["PHP","Laravel"] as $tech) {\n  echo $tech . "\\n";\n}\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',30,1,0),
(2,'PHP Functions','video','<h2>Functions in PHP</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\nfunction greet(string $name, string $role = "Student"): string {\n  return "Hello, $name! You are a $role.";\n}\necho greet("Komal", "Instructor");\n// Output: Hello, Komal! You are an Instructor.\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',20,2,0),
(3,'PHP Arrays','video','<h2>Arrays in PHP</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\n$fruits = ["Apple","Mango","Banana"];\necho count($fruits); // 3\necho $fruits[0];     // Apple\n\n// Associative array\n$student = ["name"=>"Komal","score"=>95,"pass"=>true];\necho $student["name"]; // Komal\n\n// Array functions\nsort($fruits);\n$filtered = array_filter($fruits, fn($f) => strlen($f) > 5);\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',25,1,0),
(4,'OOP in PHP','video','<h2>Object-Oriented PHP</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\nclass Course {\n  private string $title;\n  private string $instructor;\n\n  public function __construct(string $title, string $instructor) {\n    $this->title      = $title;\n    $this->instructor = $instructor;\n  }\n\n  public function getInfo(): string {\n    return "{$this->title} by {$this->instructor}";\n  }\n}\n\n$course = new Course("PHP Bootcamp","Komal Gaikwad");\necho $course->getInfo();\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',40,1,0),
(5,'MySQL Connections with PDO','video','<h2>Connecting to MySQL with PDO</h2><pre class="bg-dark text-light p-3 rounded"><code>&lt;?php\ntry {\n  $pdo = new PDO("mysql:host=localhost;dbname=learnsphere", "root", "");\n  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);\n\n  // Prepared statement (prevents SQL injection)\n  $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");\n  $stmt->execute([$email]);\n  $user = $stmt->fetch(PDO::FETCH_ASSOC);\n} catch (PDOException $e) {\n  echo "Error: " . $e->getMessage();\n}\n?&gt;</code></pre>','https://www.youtube.com/embed/AbsAJB7LI0Q',35,1,0),
(6,'Installing Laravel','video','<h2>Laravel Installation</h2><pre class="bg-dark text-light p-3 rounded"><code># Via Composer\ncomposer create-project laravel/laravel learnsphere\ncd learnsphere\n\n# Setup .env\nDB_DATABASE=learnsphere\nDB_USERNAME=root\nDB_PASSWORD=\n\n# Generate key\nphp artisan key:generate\n\n# Run server\nphp artisan serve  # http://localhost:8000</code></pre>','https://www.youtube.com/embed/MFh0Fd7BsjE',20,1,1),
(7,'Laravel Routing','video','<h2>Laravel Routing</h2><pre class="bg-dark text-light p-3 rounded"><code>// routes/api.php\nRoute::middleware("auth:sanctum")->group(function () {\n  Route::apiResource("courses", CourseController::class);\n  Route::post("courses/{id}/enroll",   [CourseController::class,"enroll"]);\n  Route::post("courses/{id}/progress", [CourseController::class,"progress"]);\n});\n\n// Public routes\nRoute::post("auth/login",    [AuthController::class,"login"]);\nRoute::post("auth/register", [AuthController::class,"register"]);</code></pre>','https://www.youtube.com/embed/MFh0Fd7BsjE',25,1,0),
(8,'Eloquent ORM','video','<h2>Eloquent ORM</h2><pre class="bg-dark text-light p-3 rounded"><code>// Models with relationships\nclass Course extends Model {\n  public function instructor() {\n    return $this->belongsTo(User::class,"instructor_id");\n  }\n  public function sections() {\n    return $this->hasMany(Section::class);\n  }\n  public function enrollments() {\n    return $this->hasMany(Enrollment::class);\n  }\n}\n\n// Querying\n$courses = Course::with(["instructor","sections.lessons"])\n  ->where("is_published",true)\n  ->paginate(10);\n</code></pre>','https://www.youtube.com/embed/MFh0Fd7BsjE',30,1,0),
(9,'JWT with Sanctum','video','<h2>API Authentication with Sanctum</h2><pre class="bg-dark text-light p-3 rounded"><code>// AuthController\npublic function login(Request $request) {\n  $credentials = $request->validate([\n    "email"    => "required|email",\n    "password" => "required",\n  ]);\n  if (!Auth::attempt($credentials)) {\n    return response()->json(["message"=>"Invalid credentials"],401);\n  }\n  $user  = Auth::user();\n  $token = $user->createToken("auth_token")->plainTextToken;\n  return response()->json(["token"=>$token,"user"=>$user]);\n}</code></pre>','https://www.youtube.com/embed/MFh0Fd7BsjE',35,1,0),
(10,'What is React?','video','<h2>Introduction to React.js</h2><p>React is a JavaScript library for building user interfaces maintained by Meta.</p><h3>Key Concepts</h3><ul><li><strong>Components</strong> — Reusable UI pieces</li><li><strong>JSX</strong> — HTML in JavaScript</li><li><strong>Virtual DOM</strong> — Efficient rendering</li><li><strong>State &amp; Props</strong> — Data management</li></ul><pre class="bg-dark text-light p-3 rounded"><code>function CourseCard({ title, instructor, rating }) {\n  return (\n    &lt;div className="card"&gt;\n      &lt;h3&gt;{title}&lt;/h3&gt;\n      &lt;p&gt;By {instructor}&lt;/p&gt;\n      &lt;span&gt;⭐ {rating}&lt;/span&gt;\n    &lt;/div&gt;\n  );\n}\nexport default CourseCard;</code></pre>','https://www.youtube.com/embed/Tn6-PIqc4UM',20,1,1),
(10,'React Setup with Vite','video','<h2>Creating a React App with Vite</h2><pre class="bg-dark text-light p-3 rounded"><code>npm create vite@latest my-app -- --template react\ncd my-app\nnpm install\nnpm run dev\n# Runs at http://localhost:5173</code></pre><h3>Project Structure</h3><pre class="bg-dark text-light p-3 rounded"><code>src/\n├── App.jsx\n├── main.jsx\n├── index.css\n└── components/</code></pre>','https://www.youtube.com/embed/Tn6-PIqc4UM',15,2,1),
(10,'Components and Props','video','<h2>Components and Props</h2><pre class="bg-dark text-light p-3 rounded"><code>// Parent passes data via props\nfunction App() {\n  const courses = [\n    { id:1, title:"PHP Bootcamp", instructor:"Komal" }\n  ];\n  return (\n    &lt;div&gt;\n      {courses.map(c => (\n        &lt;CourseCard key={c.id} title={c.title} instructor={c.instructor} /&gt;\n      ))}\n    &lt;/div&gt;\n  );\n}\n\n// Child receives props\nfunction CourseCard({ title, instructor }) {\n  return &lt;div&gt;&lt;h3&gt;{title}&lt;/h3&gt;&lt;p&gt;{instructor}&lt;/p&gt;&lt;/div&gt;;\n}</code></pre>','https://www.youtube.com/embed/Tn6-PIqc4UM',30,3,0),
(10,'useState Hook','video','<h2>useState Hook</h2><pre class="bg-dark text-light p-3 rounded"><code>import { useState } from "react";\n\nfunction SearchBar() {\n  const [query,  setQuery]  = useState("");\n  const [results,setResults]= useState([]);\n\n  return (\n    &lt;div&gt;\n      &lt;input\n        value={query}\n        onChange={e => setQuery(e.target.value)}\n        placeholder="Search courses..."\n      /&gt;\n      &lt;p&gt;{results.length} results for "{query}"&lt;/p&gt;\n    &lt;/div&gt;\n  );\n}</code></pre>','https://www.youtube.com/embed/O6P86uwfdR0',35,4,0),
(10,'React Quiz','quiz',NULL,NULL,0,5,0),
(11,'useEffect Hook','video','<h2>useEffect for Side Effects</h2><pre class="bg-dark text-light p-3 rounded"><code>import { useState, useEffect } from "react";\n\nfunction CourseList() {\n  const [courses, setCourses] = useState([]);\n  const [loading, setLoading] = useState(true);\n\n  useEffect(() => {\n    fetch("/api/courses")\n      .then(r => r.json())\n      .then(data => { setCourses(data.data); setLoading(false); });\n  }, []); // [] = run only once on mount\n\n  if (loading) return &lt;div&gt;Loading...&lt;/div&gt;;\n  return &lt;div&gt;{courses.map(c => &lt;p key={c.id}&gt;{c.title}&lt;/p&gt;)}&lt;/div&gt;;\n}</code></pre>','https://www.youtube.com/embed/0ZJgIjIuY7U',30,1,0),
(11,'Custom Hooks','video','<h2>Building Custom Hooks</h2><pre class="bg-dark text-light p-3 rounded"><code>// useFetch.js\nfunction useFetch(url) {\n  const [data,    setData]    = useState(null);\n  const [loading, setLoading] = useState(true);\n  const [error,   setError]   = useState(null);\n\n  useEffect(() => {\n    fetch(url)\n      .then(r => r.json())\n      .then(setData)\n      .catch(setError)\n      .finally(() => setLoading(false));\n  }, [url]);\n\n  return { data, loading, error };\n}\n\n// Usage\nfunction Courses() {\n  const { data, loading } = useFetch("/api/courses");\n  if (loading) return &lt;p&gt;Loading...&lt;/p&gt;;\n  return &lt;pre&gt;{JSON.stringify(data,null,2)}&lt;/pre&gt;;\n}</code></pre>','https://www.youtube.com/embed/0ZJgIjIuY7U',25,2,0),
(12,'React Router Setup','video','<h2>React Router v6</h2><pre class="bg-dark text-light p-3 rounded"><code>// App.jsx\nimport { BrowserRouter, Routes, Route } from "react-router-dom";\n\nfunction App() {\n  return (\n    &lt;BrowserRouter&gt;\n      &lt;Routes&gt;\n        &lt;Route path="/"         element={&lt;Home /&gt;} /&gt;\n        &lt;Route path="/courses"  element={&lt;CourseList /&gt;} /&gt;\n        &lt;Route path="/courses/:slug" element={&lt;CourseDetail /&gt;} /&gt;\n        &lt;Route path="/learn/:id"    element={&lt;Player /&gt;} /&gt;\n        &lt;Route path="/dashboard"    element={&lt;Dashboard /&gt;} /&gt;\n      &lt;/Routes&gt;\n    &lt;/BrowserRouter&gt;\n  );\n}</code></pre>','https://www.youtube.com/embed/Ul3y1LXxzdU',25,1,0),
(13,'Context API','video','<h2>Context API for Global State</h2><pre class="bg-dark text-light p-3 rounded"><code>// AuthContext.jsx\nimport { createContext, useContext, useState } from "react";\n\nconst AuthContext = createContext();\n\nexport function AuthProvider({ children }) {\n  const [user, setUser] = useState(null);\n\n  const login = async (email, password) => {\n    const res = await fetch("/api/auth/login", {\n      method: "POST",\n      body: JSON.stringify({ email, password }),\n      headers: { "Content-Type": "application/json" }\n    });\n    const data = await res.json();\n    setUser(data.user);\n    localStorage.setItem("token", data.token);\n  };\n\n  return (\n    &lt;AuthContext.Provider value={{ user, login }}&gt;\n      {children}\n    &lt;/AuthContext.Provider&gt;\n  );\n}\n\nexport const useAuth = () => useContext(AuthContext);</code></pre>','https://www.youtube.com/embed/5LrDIWkK_Bc',35,1,0);

INSERT INTO quizzes (lesson_id,course_id,title,pass_percentage,time_limit_minutes) VALUES
(4,1,'PHP Variables Quiz',70,10),
(17,3,'React Basics Quiz',70,15);

INSERT INTO quiz_questions (quiz_id,question,option_a,option_b,option_c,option_d,correct_option,explanation,sort_order) VALUES
(1,'Which symbol declares a variable in PHP?','#','@','$','&','C','All PHP variables start with $ (dollar sign).',1),
(1,'Which is a valid PHP variable name?','1name','$user_name','user-name','var name','B','Variables cannot start with numbers or contain hyphens.',2),
(1,'How do you end a PHP statement?','Period (.)','Semicolon (;)','Colon (:)','Comma (,)','B','PHP statements must end with a semicolon.',3),
(1,'Which outputs text in PHP?','print_text()','console.log()','echo','output()','C','echo and print both output text; echo is more common.',4),
(1,'What does var_dump() do?','Declares a variable','Deletes a variable','Prints type and value','Converts type','C','var_dump() outputs the data type and value — useful for debugging.',5),
(1,'Which stores TRUE or FALSE?','String','Integer','Float','Boolean','D','Boolean stores true or false values.',6),
(1,'How to create an array?','$a=array(1,2) or $a=[1,2]','$a={1,2}','$a=(1,2)','$a=<1,2>','A','Both array() and [] syntax create arrays.',7),
(2,'What does JSX stand for?','JavaScript XML','Java Syntax Extension','JavaScript Extension','Java XML','A','JSX = JavaScript XML. It lets you write HTML-like syntax in JS.',1),
(2,'Which hook manages state?','useEffect','useRef','useState','useContext','C','useState is the primary hook for component state.',2),
(2,'What are props?','CSS properties','Data from parent to child','State variables','Event handlers','B','Props are read-only data passed from parent to child components.',3),
(2,'Create React app with Vite?','npm init react-app','create-react-app','npm create vite@latest app -- --template react','npx react-create app','C','Vite is the modern fast way to scaffold React projects.',4),
(2,'What does useEffect do?','Manages state','Handles side effects','Creates refs','Renders JSX','B','useEffect handles side effects: API calls, subscriptions, timers.',5),
(2,'What triggers a re-render?','Changing a variable','Updating state via useState','Adding a comment','Importing a module','B','React re-renders when state or props change.',6);

INSERT INTO assignments (course_id,section_id,title,description,instructions,due_days,max_score) VALUES
(1,3,'Build a PHP Contact Form','Create a working contact form with PHP validation and MySQL storage','1) Name, email, subject, message fields\n2) PHP server-side validation\n3) Store in MySQL\n4) Success/error messages\n5) Submit as ZIP file',7,100),
(2,9,'Build a REST API with Laravel','Create a CRUD REST API for a blog','1) Sanctum authentication\n2) Posts CRUD API with validation\n3) Pagination\n4) API Resources\n5) Submit GitHub link',10,100),
(3,14,'React Course Listing App','Build a course listing SPA','1) Course listing with search/filter\n2) Course detail page\n3) React Router navigation\n4) API integration\n5) Loading and error states\n6) Submit GitHub link',7,100);

INSERT INTO enrollments (student_id,course_id,progress_percent,enrolled_at,completed_at,certificate_issued,certificate_number) VALUES
(4,1,60,'2026-01-10 09:00:00',NULL,0,NULL),
(4,3,30,'2026-02-05 10:00:00',NULL,0,NULL),
(5,1,100,'2025-12-01 09:00:00','2026-01-15 18:00:00',1,'LS-2026-PHP-00001'),
(5,2,45,'2026-01-20 10:00:00',NULL,0,NULL),
(6,3,75,'2026-01-15 11:00:00',NULL,0,NULL),
(6,5,20,'2026-02-10 09:00:00',NULL,0,NULL);

INSERT INTO lesson_progress (student_id,lesson_id,course_id,completed,completed_at) VALUES
(4,1,1,1,'2026-01-10 10:00:00'),(4,2,1,1,'2026-01-11 11:00:00'),(4,3,1,1,'2026-01-12 14:00:00'),(4,5,1,1,'2026-01-13 10:00:00'),
(5,1,1,1,'2025-12-01 10:00:00'),(5,2,1,1,'2025-12-02 11:00:00'),(5,3,1,1,'2025-12-03 14:00:00'),
(6,14,3,1,'2026-01-16 10:00:00'),(6,15,3,1,'2026-01-17 11:00:00'),(6,16,3,1,'2026-01-18 14:00:00'),(6,17,3,1,'2026-01-19 10:00:00');

INSERT INTO reviews (student_id,course_id,rating,comment) VALUES
(5,1,5,'Excellent course! Komal explains PHP very clearly. Real-world projects really helped. Highly recommended!'),
(6,3,5,'Best React course I found. Hooks section was particularly well explained. Step-by-step makes it easy to follow.'),
(4,1,4,'Great comprehensive content. Some videos could be more concise but overall very thorough.'),
(5,2,5,'Laravel course is outstanding. Covered everything from basics to deployment. REST API section was exactly what I needed.');

INSERT INTO discussions (course_id,lesson_id,user_id,parent_id,title,body,is_pinned) VALUES
(1,1,4,NULL,'Question about PHP variable scope','Hi, confused about variable scope in PHP. What is the difference between local and global variables?',0),
(1,NULL,2,1,NULL,'Great question! Variables inside a function are local. Use the "global" keyword or $GLOBALS to access globals inside functions.',0),
(3,14,6,NULL,'Best practice for component file structure?','What is the recommended way to organise React components in a large project?',0),
(3,NULL,2,3,NULL,'Give each component its own folder: Button/Button.jsx, Button/Button.css, Button/Button.test.jsx',0),
(1,NULL,2,NULL,'Welcome to PHP Bootcamp!','Welcome everyone! Post questions here. I check discussions daily and respond within 24 hours.',1);

INSERT INTO notifications (user_id,type,title,body,data) VALUES
(4,'enrollment','Enrolled in PHP Bootcamp','You have enrolled in Complete PHP & MySQL Bootcamp. Start learning!','{"course_id":1}'),
(4,'enrollment','Enrolled in React.js Guide','Welcome to React.js Complete Guide!','{"course_id":3}'),
(5,'certificate','Certificate Earned!','Congratulations! You completed PHP Bootcamp. Your certificate is ready.','{"course_id":1,"cert":"LS-2026-PHP-00001"}'),
(6,'enrollment','Enrolled in React.js Guide','Welcome! Start with the first lesson today.','{"course_id":3}'),
(2,'new_enrollment','New Student Enrolled','Priya Student enrolled in your PHP Bootcamp course.','{"course_id":1,"student_id":4}');
