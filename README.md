## NOCTURNE — Systems Engineer Portfolio

Hybrid tech/art portfolio landing page built with Next.js (App Router) and CSS Modules. Features a dark cyber grid background, interactive systems map, and concise sections for philosophy, ecosystem, principles, and tech stack.

### Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

### Project structure
- `app/page.tsx` — main page layout with hero, systems map, cards, and footer
- `app/page.module.css` — page-level styling and animations
- `app/globals.css` — design tokens (lime + charcoal), base typography

### Notes
- Animations respect `prefers-reduced-motion`.
- Fonts: Space Grotesk (display/body) and JetBrains Mono (mono accents).

### Scripts
- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — lint with Next.js ESLint config

## Docker image

```bash
docker build -t nocturne-portfolio:local .
```

## Nocturne cluster

`k8s/` holds the whole cluster: this portfolio, `living-dead-beat` (client and server) and `tales_of_angeluz`, one pod each. A Caddy gateway is the only public door and sends each domain to its app.

| App | Local | Production |
| --- | --- | --- |
| `nocturne-portfolio` | http://dev.nocturne.localhost | https://dev.mawgrim.com |
| `living-dead-beat` | http://game.nocturne.localhost | https://game.mawgrim.com |
| `tales_of_angeluz` | http://dnd.nocturne.localhost | https://dnd.mawgrim.com |

### Local

1. In Docker Desktop, open Settings > Kubernetes, enable it and choose **kubeadm**, which uses the images you build directly.
2. Build the four images. From the folder that holds the three repos:

```bash
docker build -t nocturne-portfolio:local nocturne-portfolio
docker build --target client -t living-dead-beat-client:local living-dead-beat
docker build --target server -t living-dead-beat-server:local living-dead-beat
docker build -t tales-of-angeluz:local tales_of_angeluz
```

3. From this repo, create the cluster:

```bash
kubectl config use-context docker-desktop
kubectl apply -k k8s/local
kubectl -n nocturne get pods
```

Ports 80 and 8081 to 8083 must be free. After you rebuild an image, restart its app: `kubectl -n nocturne rollout restart deployment portfolio` (or `game-client`, `game-server`, `dnd`).

### Other devices on the network

Every device resolves `.localhost` to itself, so the others use your IP, with one port per app. For `192.168.1.20`:

- `nocturne-portfolio`: http://192.168.1.20:8081
- `living-dead-beat`: http://192.168.1.20:8082
- `tales_of_angeluz`: http://192.168.1.20:8083

Find your IP with `ipconfig`. If they cannot connect, open the port to your network only, in PowerShell as administrator:

```powershell
New-NetFirewallRule -DisplayName "Nocturne" -Direction Inbound -Protocol TCP -LocalPort 8081-8083 -RemoteAddress LocalSubnet -Action Allow
```

### Production

1. Point the DNS records of `dev`, `game` and `dnd` to the server and open ports 80 and 443. Nothing else can use them, so stop nginx there first.
2. Install Kubernetes on the server, without its own gateway:

```bash
curl -sfL https://get.k3s.io | sh -s - --disable=traefik
```

3. Publish each image to GitHub (`docker login ghcr.io` first) and make the packages public, or the server cannot download them:

```bash
for image in nocturne-portfolio living-dead-beat-client living-dead-beat-server tales-of-angeluz; do
	docker tag $image:local ghcr.io/pabs9230/$image:1
	docker push ghcr.io/pabs9230/$image:1
done
```

4. On the server, from this repo: `sudo k3s kubectl apply -k k8s/prod`. Caddy gets the HTTPS certificates by itself.

To release a new version, push the image with the next number, change its `newTag` in `k8s/prod/kustomization.yaml` and apply again.

### Data

Game rankings, dnd worlds and certificates live in volumes that survive restarts and updates. `kubectl delete -k` **erases them**. To back up dnd: `kubectl -n nocturne cp <dnd-pod>:/app/data ./dnd_backup`.
