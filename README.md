# Notes App (KIII project)

Tiny 3-service app: **nginx frontend -> Node/Express backend -> PostgreSQL**.

## Run with Docker Compose
```bash
cp .env.example .env
docker compose up --build
# open http://localhost:8080
```

## CI (GitHub Actions)
On every push to `main`, `.github/workflows/ci.yml` builds and pushes
`notes-backend` and `notes-frontend` to Docker Hub.
Repo secrets needed: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`.

## Kubernetes (minikube)
```bash
# replace the placeholder with your Docker Hub username
sed -i 's/YOUR_DOCKERHUB_USER/yourname/g' k8s/*.yaml

minikube start
minikube addons enable ingress

kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
kubectl get all,ingress,pvc -n notes

# map the host (use `minikube ip`; on Docker driver run `minikube tunnel` and use 127.0.0.1)
echo "$(minikube ip) notes.local" | sudo tee -a /etc/hosts
# open http://notes.local
```

## Architecture
- frontend (Deployment + Service + Ingress): serves HTML, proxies `/api` to `backend`
- backend (Deployment + Service + ConfigMap + Secret): REST API
- postgres (StatefulSet + headless Service + ConfigMap + Secret + PVC)
