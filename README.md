# Student & Department Management System

A web-based Student and Department Management System built using Django REST Framework, MySQL, and a separate Django client application.

## Tech Stack

- **Backend:** Python, Django, Django REST Framework
- **Frontend:** Django, HTML, CSS, JavaScript
- **Database:** MySQL
- **API Testing:** Postman
- **Version Control:** Git and GitHub

## Project Structure

```text
StudentDepartmentManagementSystem/
│
├── backend/
│   ├── StudentManagementProject/
│   ├── departments/
│   ├── students/
│   └── manage.py
│
├── client/
│   ├── StudentManagementClient/
│   ├── portal/
│   └── manage.py
│
├── postman/
│   └── StudentManagement.postman_collection.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd StudentDepartmentManagementSystem
```

### 2. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Configure the MySQL database credentials in the `.env` file.

Run migrations and start the backend:

```bash
python manage.py migrate
python manage.py runserver 8000
```

### 3. Client Setup

Open another terminal:

```bash
cd client
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver 8001
```

## Git Workflow

We use separate branches to organise development and keep the main branch stable.

### Branch Structure

| Branch | Purpose |
|---|---|
| `main` | Stable, final version of the project |
| `develop` | Combined development work |
| `feature/*` | Individual features and implementation tasks |

### Feature Branches

Examples of feature branches used for development:

```text
main
 └── develop
      ├── feature/backend-setup
      ├── feature/department-api
      ├── feature/student-api
      ├── feature/dashboard-api
      ├── feature/client-setup
      ├── feature/client-ui
      └── feature/api-integration
```

### Branching Workflow

1. Create a feature branch from `develop`.
2. Implement the assigned changes.
3. Stage and commit the changes.
4. Push the feature branch to GitHub.
5. Merge the feature branch into `develop`.
6. Once development and testing are complete, merge `develop` into `main`.

### Common Git Commands

**Check current branch and working status**

```bash
git branch
git status
```

**Create and switch to a feature branch**

```bash
git checkout develop
git pull origin develop
git checkout -b feature/branch-name
```

**Commit and push changes**

```bash
git add .
git commit -m "Add department API"
git push -u origin feature/branch-name
```

**Merge feature branch into develop**

```bash
git checkout develop
git pull origin develop
git merge feature/branch-name
git push origin develop
```

**Merge develop into main**

```bash
git checkout main
git pull origin main
git merge develop
git push origin main
```

### View Commit History and Branch Graph

To view commits across all branches in a graphical format:

```bash
git log --oneline --graph --decorate --all
```

Other useful commands:

```bash
git branch -a
git log --oneline
git log --oneline --graph --all
git remote -v
```

## Important Notes

- Never commit the `.env` file or database passwords.
- Keep `main` stable and merge completed work through `develop`.
- Pull the latest changes from `develop` before creating a new feature branch.
- Use meaningful commit messages.
- Resolve merge conflicts before pushing the merged changes.