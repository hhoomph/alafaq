$paths = @(
  '/', '/category/22', '/category/17', '/category/25', '/category/3', '/category/10', '/category/7',
  '/category/64662', '/category/64759', '/todays_issue', '/electrony', '/allAuthors', '/albums',
  '/search', '/masterclass', '/auth/login', '/auth/register', '/about', '/contact', '/privacy',
  '/terms', '/subscription', '/admin', '/admin/articles', '/categories/22', '/categories/64746'
)
foreach ($p in $paths) {
  $code = (curl -s -o /dev/null -w '%{http_code}' -m 20 "http://localhost:3000$p")
  Write-Host ("{0} -> {1}" -f $p, $code)
}
