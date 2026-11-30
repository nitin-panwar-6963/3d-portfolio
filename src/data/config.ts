const config = {
  title: "Nitin Panwar | Cloud & DevOps Engineer",
  description: {
    long: "Portfolio of Nitin Panwar, a Cloud & DevOps Engineer with hands-on experience in AWS, Kubernetes, Docker, Terraform, Ansible and Jenkins CI/CD. Explore projects like RoadGuard AI, HazardLens and Jurix AI built with automated pipelines, Infrastructure as Code and DevSecOps workflows.",
    short:
      "Cloud & DevOps Engineer building automated CI/CD pipelines, containerized workloads and secure cloud infrastructure.",
  },
  keywords: [
    "Nitin Panwar",
    "portfolio",
    "Cloud Engineer",
    "DevOps Engineer",
    "DevSecOps",
    "AWS",
    "Kubernetes",
    "Docker",
    "Terraform",
    "Ansible",
    "Jenkins",
    "Helm",
    "Prometheus",
    "Grafana",
    "FastAPI",
    "CI/CD",
    "Infrastructure as Code",
    "RoadGuard AI",
    "HazardLens",
    "Jurix AI",
  ],
  author: "Nitin Panwar",
  role: "Cloud & DevOps Engineer",
  email: "nitinpanwar6963@gmail.com",
  phone: "+91 9456416963",
  phoneHref: "tel:+919456416963",
  // TODO: replace with your real deployed URL (e.g. your Vercel domain)
  site: "https://nitinpanwar.vercel.app",

  // resume file lives in /public
  resume: "/Nitin_Panwar_Cloud_DevOps_Engineer_Resume.pdf",
  // internship completion certificate (from resume)
  certificate:
    "https://drive.google.com/file/d/1yGCuo4AQB50YzYjTYV2uwPQDbLXzUntJ/view?usp=drivesdk",

  // for github stars button
  githubUsername: "nitin-panwar-6963",
  githubRepo: "3d-portfolio",

  get ogImg() {
    return this.site + "/assets/seo/og-image.png";
  },
  social: {
    linkedin: "https://www.linkedin.com/in/nitin-panwar-0329b4328",
    github: "https://github.com/nitin-panwar-6963",
    dockerhub: "https://hub.docker.com/u/nitinpanwar6963",
    leetcode: "https://leetcode.com/u/nitinpanwar6963/",
  },
};
export { config };
