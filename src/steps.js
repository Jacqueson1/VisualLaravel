const createSteps = [
  {
    title: 'What is CRUD?',
    at: 0,
    file: 'CRUD',
    lang: 'php',
    caption: 'Almost every app does four things with data: Create, Read, Update, Delete. Laravel maps each one to an HTTP verb. We will follow one Create request.',
    code: `// Create  -> POST
// Read    -> GET
// Update  -> PUT / PATCH
// Delete  -> DELETE`
  },
  {
    title: 'The browser sends a request',
    at: 0,
    set: { method: 'POST', url: '/posts' },
    file: 'resources/views/posts/create.blade.php',
    lang: 'xml',
    caption: 'You fill in a form and press Save. The browser sends a POST request to /posts.',
    code: `<form method="POST" action="/posts">
  @csrf
  <input name="title">
  <button>Save</button>
</form>`
  },
  {
    title: 'The route matches',
    at: 1,
    file: 'routes/web.php',
    lang: 'php',
    caption: 'Laravel finds a POST route on /posts and knows which controller method to call.',
    code: `Route::post('/posts', [PostController::class, 'store']);`
  },
  {
    title: 'The controller receives it',
    at: 2,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The store method runs. It gets the request object, which holds everything the user sent.',
    code: `public function store(Request $request)
{
    // $request->title is what the user typed
}`
  },
  {
    title: 'Validation can reject it',
    at: 2,
    fail: true,
    set: { validation: 'failed' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'If the title is empty, validate() stops here. The request goes back to the form with errors and never reaches the database.',
    code: `$data = $request->validate([
    'title' => 'required|max:255',
]);`
  },
  {
    title: 'The model talks to the database',
    at: 3,
    set: { validation: 'passed' },
    file: 'app/Models/Post.php',
    lang: 'php',
    caption: 'Valid data goes to the Post model. Eloquent turns this one line into SQL for you.',
    code: `Post::create($data);`
  },
  {
    title: 'A row is saved',
    at: 4,
    row: true,
    set: { queries: '1' },
    file: 'SQL that Eloquent runs',
    lang: 'sql',
    caption: 'The database inserts a new row into the posts table.',
    code: `INSERT INTO posts (title, created_at, updated_at)
VALUES ('My first post', NOW(), NOW());`
  },
  {
    title: 'Redirect back to a page',
    at: 5,
    respond: true,
    row: true,
    set: { status: '302' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The controller redirects the browser to the posts list, which now shows the new post.',
    code: `return redirect('/posts');`
  },
  {
    title: 'Recap',
    at: 0,
    file: 'The whole Create flow',
    lang: 'php',
    caption: 'Request, route, controller, validation, model, database, redirect. Read, Update and Delete follow the same path with different verbs.',
    code: `POST /posts
  -> Route
  -> PostController@store
  -> validate()
  -> Post::create()
  -> INSERT
  -> redirect('/posts')`
  }
];

const readSteps = [
  {
    title: 'What is Read?',
    at: 0,
    file: 'CRUD',
    lang: 'php',
    caption: 'Read means fetching data without changing it. Laravel uses GET for it. We will follow a request for the list of posts.',
    code: `// Read -> GET /posts   (list)
// Read -> GET /posts/1 (one post)`
  },
  {
    title: 'The browser asks for the page',
    at: 0,
    set: { method: 'GET', url: '/posts' },
    file: 'resources/views/layout.blade.php',
    lang: 'xml',
    caption: 'You click a link. The browser sends a GET request to /posts. There is no form and no data to send.',
    code: `<a href="/posts">All posts</a>`
  },
  {
    title: 'The route matches',
    at: 1,
    file: 'routes/web.php',
    lang: 'php',
    caption: 'This time Laravel looks for a GET route on /posts. It points to the index method.',
    code: `Route::get('/posts', [PostController::class, 'index']);`
  },
  {
    title: 'The controller runs index',
    at: 2,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'index() has one job: collect the data the page needs, then hand it to a view.',
    code: `public function index()
{
    // fetch posts, then show them
}`
  },
  {
    title: 'The model fetches the posts',
    at: 3,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The Post model asks the database for all posts, newest first.',
    code: `$posts = Post::latest()->get();`
  },
  {
    title: 'The database runs a SELECT',
    at: 4,
    set: { queries: '1' },
    stream: { from: 4, to: 5, count: 5 },
    file: 'SQL that Eloquent runs',
    lang: 'sql',
    caption: 'Nothing is changed. The database only reads rows and returns them.',
    code: `SELECT * FROM posts
ORDER BY created_at DESC;`
  },
  {
    title: 'The view receives the data',
    at: 5,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The controller passes the posts to a Blade view.',
    code: `return view('posts.index', compact('posts'));`
  },
  {
    title: 'The view renders the list',
    at: 5,
    respond: true,
    set: { status: '200' },
    file: 'resources/views/posts/index.blade.php',
    lang: 'xml',
    caption: 'Blade loops over the posts and builds the HTML. That HTML is the response the browser shows.',
    code: `@foreach ($posts as $post)
  <h2>{{ $post->title }}</h2>
@endforeach`
  },
  {
    title: 'Recap',
    at: 0,
    file: 'The whole Read flow',
    lang: 'php',
    caption: 'GET request, route, controller, model, SELECT, view. Compared with Create: no validation and no INSERT.',
    code: `GET /posts
  -> Route
  -> PostController@index
  -> Post::latest()->get()
  -> SELECT
  -> view('posts.index')`
  }
];

const nPlusOneSteps = [
  {
    title: 'What is the N+1 problem?',
    at: 2,
    file: 'The problem',
    lang: 'php',
    caption: 'Loading 100 posts is one query. Showing each post\'s author can quietly trigger 100 more. That is N+1: 1 query for the list, plus N for the related data.',
    code: `// 1 query  -> the posts
// + N queries -> one author per post`
  },
  {
    title: 'The controller loads the posts',
    at: 3,
    set: { posts: '100', approach: 'lazy', queries: '1' },
    stream: { from: 3, to: 4, count: 1 },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'One query fetches all 100 posts. So far, so good.',
    code: `$posts = Post::all();`
  },
  {
    title: 'The loop asks for every author',
    at: 3,
    set: { queries: '101' },
    stream: { from: 3, to: 4, count: 10 },
    file: 'resources/views/posts/index.blade.php',
    lang: 'xml',
    caption: 'Each time the loop reads $post->user, Laravel runs another query for that one author. 100 posts means 100 extra queries.',
    code: `@foreach ($posts as $post)
  {{ $post->user->name }}
@endforeach

-- SELECT * FROM users WHERE id = 1;
-- SELECT * FROM users WHERE id = 2;
-- ... 98 more`
  },
  {
    title: 'The fix: eager loading',
    at: 3,
    set: { approach: 'eager' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'with() tells Eloquent to load the authors together with the posts, before the loop starts.',
    code: `$posts = Post::with('user')->get();`
  },
  {
    title: 'Two queries, not 101',
    at: 4,
    set: { queries: '2' },
    stream: { from: 3, to: 4, count: 2 },
    file: 'SQL that Eloquent runs',
    lang: 'sql',
    caption: 'One query for the posts, one for all their authors at once. The count stays at 2 whether you have 10 posts or 10,000.',
    code: `SELECT * FROM posts;
SELECT * FROM users
WHERE id IN (1, 2, 3, ...);`
  },
  {
    title: 'Recap',
    at: 0,
    file: 'The N+1 problem',
    lang: 'php',
    caption: 'Lazy loading in a loop causes N+1. Use with() to load related data up front. Tools like Laravel Debugbar show your query count.',
    code: `Post::all()           // 1 + N queries
Post::with('user')->get() // 2 queries`
  }
];

const updateSteps = [
  {
    title: 'What is Update?',
    at: 0,
    file: 'CRUD',
    lang: 'php',
    caption: 'Update changes an existing row. Laravel uses PUT or PATCH for it. We will edit the title of post 1.',
    code: `// Update -> PUT   /posts/1  (replace)
// Update -> PATCH /posts/1  (change part)`
  },
  {
    title: 'The browser sends the form',
    at: 0,
    set: { method: 'PUT', url: '/posts/1' },
    file: 'resources/views/posts/edit.blade.php',
    lang: 'xml',
    caption: 'Browsers can only send GET and POST from a form. @method(\'PUT\') adds a hidden field that tells Laravel the real method.',
    code: `<form method="POST" action="/posts/1">
  @csrf
  @method('PUT')
  <input name="title" value="Old title">
  <button>Save</button>
</form>`
  },
  {
    title: 'The route matches',
    at: 1,
    file: 'routes/web.php',
    lang: 'php',
    caption: 'Laravel finds a PUT route. The {post} part captures the id from the URL.',
    code: `Route::put('/posts/{post}', [PostController::class, 'update']);`
  },
  {
    title: 'Laravel finds the post for you',
    at: 2,
    set: { queries: '1' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'Because the parameter is typed as Post, Laravel runs a SELECT with the id and hands you the model. This is called route model binding.',
    code: `public function update(Request $request, Post $post)
{
    // $post is already loaded from the database
}`
  },
  {
    title: 'Validate the new data',
    at: 2,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'Same as Create: check the input before saving anything.',
    code: `$data = $request->validate([
    'title' => 'required|max:255',
]);`
  },
  {
    title: 'The model saves the change',
    at: 3,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'update() copies the new values onto the model and saves it.',
    code: `$post->update($data);`
  },
  {
    title: 'The database runs an UPDATE',
    at: 4,
    set: { queries: '2' },
    file: 'SQL that Eloquent runs',
    lang: 'sql',
    caption: 'Only the row with this id changes. The WHERE clause is what keeps the other posts safe.',
    code: `UPDATE posts
SET title = 'New title', updated_at = NOW()
WHERE id = 1;`
  },
  {
    title: 'Redirect back',
    at: 5,
    respond: true,
    set: { status: '302' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The browser is sent back to the list, which now shows the new title.',
    code: `return redirect('/posts');`
  },
  {
    title: 'Recap',
    at: 0,
    file: 'The whole Update flow',
    lang: 'php',
    caption: 'Compared with Create: a PUT route, the model is found first, and the query is UPDATE with a WHERE instead of INSERT.',
    code: `PUT /posts/1
  -> Route
  -> update(Post $post)   // SELECT
  -> validate()
  -> $post->update()
  -> UPDATE ... WHERE id = 1
  -> redirect('/posts')`
  }
];

const deleteSteps = [
  {
    title: 'What is Delete?',
    at: 0,
    file: 'CRUD',
    lang: 'php',
    caption: 'Delete removes a row. Laravel uses the DELETE verb. We will delete post 1.',
    code: `// Delete -> DELETE /posts/1`
  },
  {
    title: 'The browser sends the request',
    at: 0,
    set: { method: 'DELETE', url: '/posts/1' },
    file: 'resources/views/posts/index.blade.php',
    lang: 'xml',
    caption: 'A Delete button is a small form. Like Update, it uses @method to turn POST into DELETE.',
    code: `<form method="POST" action="/posts/1">
  @csrf
  @method('DELETE')
  <button>Delete</button>
</form>`
  },
  {
    title: 'The route matches',
    at: 1,
    file: 'routes/web.php',
    lang: 'php',
    caption: 'A DELETE route on /posts/{post} points to the destroy method.',
    code: `Route::delete('/posts/{post}', [PostController::class, 'destroy']);`
  },
  {
    title: 'What if the post does not exist?',
    at: 1,
    fail: true,
    set: { status: '404' },
    file: 'DELETE /posts/999',
    lang: 'php',
    caption: 'If no post has that id, route model binding stops the request and returns 404 Not Found. The controller never runs.',
    code: `// DELETE /posts/999
// no post with id 999
// -> 404 Not Found`
  },
  {
    title: 'The controller receives the post',
    at: 2,
    set: { queries: '1' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'For an id that exists, Laravel loads the post first, exactly as in Update.',
    code: `public function destroy(Post $post)
{
    // $post is already loaded
}`
  },
  {
    title: 'The model deletes it',
    at: 3,
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'One method call on the model.',
    code: `$post->delete();`
  },
  {
    title: 'The database runs a DELETE',
    at: 4,
    set: { queries: '2' },
    file: 'SQL that Eloquent runs',
    lang: 'sql',
    caption: 'The row is removed. Without the WHERE clause this would delete every post, which is why you never write this SQL by hand carelessly.',
    code: `DELETE FROM posts
WHERE id = 1;`
  },
  {
    title: 'Redirect back',
    at: 5,
    respond: true,
    set: { status: '302' },
    file: 'app/Http/Controllers/PostController.php',
    lang: 'php',
    caption: 'The browser returns to the list, and the post is gone.',
    code: `return redirect('/posts');`
  },
  {
    title: 'Recap',
    at: 0,
    file: 'The whole Delete flow',
    lang: 'php',
    caption: 'That completes CRUD: POST creates, GET reads, PUT/PATCH updates, DELETE removes.',
    code: `DELETE /posts/1
  -> Route
  -> destroy(Post $post)   // SELECT
  -> $post->delete()
  -> DELETE ... WHERE id = 1
  -> redirect('/posts')`
  }
];

export const lessons = [
  {
    id: 'create',
    name: 'Create',
    title: 'How Laravel creates a post',
    tagline: 'Follow one request from the browser to the database.',
    chips: [
      { key: 'method', label: 'Method' },
      { key: 'url', label: 'URL' },
      { key: 'validation', label: 'Validation' },
      { key: 'queries', label: 'DB queries' },
      { key: 'status', label: 'Status' }
    ],
    steps: createSteps
  },
  {
    id: 'read',
    name: 'Read',
    title: 'How Laravel reads posts',
    tagline: 'Follow a GET request and see the data come back.',
    chips: [
      { key: 'method', label: 'Method' },
      { key: 'url', label: 'URL' },
      { key: 'queries', label: 'DB queries' },
      { key: 'status', label: 'Status' }
    ],
    steps: readSteps
  },
    {
    id: 'update',
    name: 'Update',
    title: 'How Laravel updates a post',
    tagline: 'See how an edit reaches exactly one row.',
    chips: [
      { key: 'method', label: 'Method' },
      { key: 'url', label: 'URL' },
      { key: 'queries', label: 'DB queries' },
      { key: 'status', label: 'Status' }
    ],
    steps: updateSteps
  },
  {
    id: 'delete',
    name: 'Delete',
    title: 'How Laravel deletes a post',
    tagline: 'Follow a DELETE request, including what happens when the post is missing.',
    chips: [
      { key: 'method', label: 'Method' },
      { key: 'url', label: 'URL' },
      { key: 'queries', label: 'DB queries' },
      { key: 'status', label: 'Status' }
    ],
    steps: deleteSteps
  },
  {
    id: 'n-plus-one',
    name: 'N+1',
    title: 'The N+1 query problem',
    tagline: 'See why 100 posts can mean 101 database queries.',
    chips: [
      { key: 'posts', label: 'Posts' },
      { key: 'approach', label: 'Loading' },
      { key: 'queries', label: 'DB queries' }
    ],
    steps: nPlusOneSteps
  }
];