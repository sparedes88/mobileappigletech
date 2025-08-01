# Iglesia Tech Events v2 - Git Workflow

## 🚀 Quick Git Commands Reference

### Daily Development Workflow

1. **Check status of your changes:**
   ```bash
   git status
   ```

2. **Add changes to staging:**
   ```bash
   # Add all changes
   git add .
   
   # Or add specific files
   git add src/app/pages/example/example.page.ts
   ```

3. **Commit your changes:**
   ```bash
   git commit -m "Add new feature: description of what you changed"
   ```

4. **Push to GitLab:**
   ```bash
   git push
   ```

### Common Git Operations

#### Create a new feature branch:
```bash
git checkout -b feature/new-feature-name
git push -u origin feature/new-feature-name
```

#### Switch between branches:
```bash
git checkout main
git checkout feature/branch-name
```

#### Pull latest changes from GitLab:
```bash
git pull
```

#### View commit history:
```bash
git log --oneline
```

### Repository Information
- **GitLab URL**: https://gitlab.com/sparedes88/iglesia-tech-events-v2
- **Current Branch**: main
- **Remote**: origin (configured)

### 📋 Project Features Included
- ✅ Angular 17 + Ionic 7 application
- ✅ Firebase integration with enhanced service
- ✅ Course Categories feature with full navigation
- ✅ Church detail pages with card system
- ✅ Mobile-ready (Android/iOS configuration)
- ✅ TypeScript with proper error handling

### 🔄 Typical Development Cycle
1. Make your code changes
2. Test locally: `ng serve` or `ionic serve`
3. Add changes: `git add .`
4. Commit: `git commit -m "Description of changes"`
5. Push: `git push`

### 🆘 Need Help?
- Check git status: `git status`
- View remote info: `git remote -v`
- See current branch: `git branch`
