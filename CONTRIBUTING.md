# Civic Proof AI - Git Workflow

## Branch Naming Convention

- `main` - Production ready code
- `develop` - Integration branch
- `feature/feature-name` - New features
- `bugfix/bug-name` - Bug fixes
- `deps/upgrade-name` - Dependency updates

## Commit Message Format

```
type(scope): subject

body

footer
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style
- `refactor` - Code refactoring
- `test` - Tests
- `chore` - Maintenance

### Examples
```
feat(api): add AI analysis endpoint
fix(mobile): resolve location permission crash
docs(backend): update API documentation
chore(deps): upgrade fastify to 5.0
```

## Release Process

1. Create release branch: `release/v1.0.0`
2. Update version numbers
3. Update CHANGELOG.md
4. Create PR to `main`
5. Tag release: `git tag v1.0.0`
6. Merge back to `develop`
