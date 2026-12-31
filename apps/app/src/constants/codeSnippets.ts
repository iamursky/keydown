import type { TCodeLanguage } from "@keydown/schemas";

export const CODE_LANGUAGE_NAMES: Record<TCodeLanguage, string> = {
  typescript: "TypeScript",
  python: "Python",
  go: "Go",
  rust: "Rust",
  java: "Java",
  sql: "SQL",
};

/* Written for KeyDown: short, and close to what people type at work. */
export const CODE_SNIPPETS: Record<TCodeLanguage, string[]> = {
  typescript: [
    `export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}`,
    `const response = await fetch("/api/users?page=1");
if (!response.ok) {
  throw new Error("Request failed: " + response.status);
}
const users: User[] = await response.json();`,
    `interface Cart {
  items: Item[];
  coupon?: string;
}

const total = cart.items
  .filter((item) => item.quantity > 0)
  .reduce((sum, item) => sum + item.price * item.quantity, 0);`,
    `const [isOpen, setIsOpen] = useState(false);

useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") setIsOpen(false);
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, []);`,
    `type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parse(input: string): Result<number> {
  const value = Number(input);
  return isNaN(value) ? { ok: false, error: "NaN" } : { ok: true, value };
}`,
    `const groups = new Map<string, string[]>();
for (const word of words) {
  const key = [...word].sort().join("");
  groups.set(key, [...(groups.get(key) ?? []), word]);
}`,
    `export const debounce = (fn: () => void, ms = 200) => {
  let id: ReturnType<typeof setTimeout> | undefined;
  return () => {
    clearTimeout(id);
    id = setTimeout(fn, ms);
  };
};`,
  ],
  python: [
    `def fibonacci(n: int) -> list[int]:
    a, b = 0, 1
    result = []
    while len(result) < n:
        result.append(a)
        a, b = b, a + b
    return result`,
    `with open("report.csv", newline="") as file:
    rows = list(csv.DictReader(file))
total = sum(float(row["price"]) for row in rows)
print(f"{len(rows)} rows, total: {total:.2f}")`,
    `@dataclass
class Point:
    x: float = 0.0
    y: float = 0.0

    def distance(self, other: "Point") -> float:
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5`,
    `try:
    config = json.loads(path.read_text())
except FileNotFoundError:
    config = {"debug": False, "port": 8080}
except json.JSONDecodeError as error:
    raise SystemExit(f"Bad config: {error}")`,
    `counts = {}
for word in text.lower().split():
    counts[word] = counts.get(word, 0) + 1
top = sorted(counts.items(), key=lambda pair: -pair[1])[:10]`,
    `async def fetch_all(urls):
    async with httpx.AsyncClient(timeout=10) as client:
        tasks = [client.get(url) for url in urls]
        return await asyncio.gather(*tasks)`,
    `if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", default="world")
    args = parser.parse_args()
    print("Hello, " + args.name + "!")`,
  ],
  go: [
    `func Max(values []int) (int, error) {
  if len(values) == 0 {
    return 0, errors.New("empty slice")
  }
  max := values[0]
  for _, v := range values[1:] {
    if v > max {
      max = v
    }
  }
  return max, nil
}`,
    `type User struct {
  ID    int    \`json:"id"\`
  Name  string \`json:"name"\`
  Email string \`json:"email,omitempty"\`
}`,
    `http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
  w.Header().Set("Content-Type", "application/json")
  fmt.Fprintln(w, "{}")
})
log.Fatal(http.ListenAndServe(":8080", nil))`,
    `var wg sync.WaitGroup
for i := 0; i < 5; i++ {
  wg.Add(1)
  go func(id int) {
    defer wg.Done()
    results <- work(id)
  }(i)
}
wg.Wait()`,
    `file, err := os.Open(path)
if err != nil {
  return fmt.Errorf("open %s: %w", path, err)
}
defer file.Close()`,
    `select {
case msg := <-messages:
  fmt.Println("got", msg)
case <-time.After(2 * time.Second):
  fmt.Println("timeout")
}`,
  ],
  rust: [
    `fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut iter = items.iter();
    let mut max = *iter.next()?;
    for &item in iter {
        if item > max {
            max = item;
        }
    }
    Some(max)
}`,
    `#[derive(Debug, Clone, PartialEq)]
enum Shape {
    Circle { radius: f64 },
    Rect { width: f64, height: f64 },
}`,
    `impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle { radius } => PI * radius * radius,
            Shape::Rect { width, height } => width * height,
        }
    }
}`,
    `let text = fs::read_to_string("input.txt")?;
let sum: i32 = text
    .lines()
    .filter_map(|line| line.trim().parse::<i32>().ok())
    .sum();
println!("Sum: {}", sum);`,
    `let mut counts: HashMap<&str, usize> = HashMap::new();
for word in text.split_whitespace() {
    *counts.entry(word).or_insert(0) += 1;
}`,
    `#[test]
fn adds_numbers() {
    let result = add(2, 2);
    assert_eq!(result, 4);
    assert!(result != 5, "math is broken");
}`,
  ],
  java: [
    `public record Point(int x, int y) {
    public double distanceTo(Point other) {
        return Math.hypot(x - other.x, y - other.y);
    }
}`,
    `List<String> names = users.stream()
    .filter(user -> user.getAge() >= 18)
    .map(User::getName)
    .sorted()
    .toList();`,
    `try (var reader = Files.newBufferedReader(path)) {
    String line;
    while ((line = reader.readLine()) != null) {
        System.out.println(line);
    }
} catch (IOException e) {
    throw new UncheckedIOException(e);
}`,
    `@GetMapping("/orders/{id}")
public ResponseEntity<Order> getOrder(@PathVariable long id) {
    return orders.findById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
}`,
    `Map<String, Integer> counts = new HashMap<>();
for (String word : words) {
    counts.merge(word, 1, Integer::sum);
}`,
    `public static int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}`,
  ],
  sql: [
    `SELECT u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.created_at >= '2026-01-01'
GROUP BY u.name
HAVING COUNT(o.id) > 3
ORDER BY orders DESC
LIMIT 10;`,
    `CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price NUMERIC(10, 2) DEFAULT 0.00,
  tags TEXT[]
);`,
    `UPDATE accounts
SET balance = balance - 100, updated_at = NOW()
WHERE id = 42 AND balance >= 100
RETURNING balance;`,
    `INSERT INTO events (user_id, type, payload)
VALUES (7, 'login', '{"device": "phone"}')
ON CONFLICT (user_id, type) DO NOTHING;`,
    `WITH monthly AS (
  SELECT date_trunc('month', paid_at) AS month, SUM(total) AS revenue
  FROM invoices
  GROUP BY 1
)
SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS growth
FROM monthly;`,
    `CREATE INDEX idx_orders_user ON orders (user_id, created_at DESC);
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 5;`,
  ],
};
