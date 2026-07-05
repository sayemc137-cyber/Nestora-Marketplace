import { Project } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Building, MapPin, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PriceFormatter } from "../properties/PriceFormatter";
import { motion } from "framer-motion";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const cover = project.coverUrl || project.images?.[0] || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80";

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pre_launch": return "bg-blue-600";
      case "under_construction": return "bg-orange-500";
      case "ready": return "bg-green-600";
      default: return "bg-primary";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace("_", " ");
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
      data-testid={`card-project-${project.id}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img 
          src={cover} 
          alt={project.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
        
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge className={`${getStatusColor(project.status)} text-white border-none uppercase tracking-wider text-[10px] font-semibold px-2.5 py-1`}>
            {formatStatus(project.status)}
          </Badge>
        </div>

        <div className="absolute bottom-4 left-4 right-4">
          <Link href={`/projects/${project.id}`} className="block group/link">
            <h3 className="font-serif text-2xl font-bold text-white group-hover/link:text-accent transition-colors drop-shadow-sm">
              {project.name}
            </h3>
          </Link>
          <div className="flex items-center text-white/90 text-sm mt-1">
            <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
            <span className="truncate">{project.location?.name}</span>
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-4">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Starting From</div>
          {project.minPrice ? (
            <PriceFormatter price={project.minPrice} className="text-xl font-semibold text-primary" />
          ) : (
            <span className="text-xl font-semibold text-primary">Price on Request</span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-4 pt-4 border-t border-border/50 text-sm">
          {project.developer && (
            <div className="flex items-center gap-2" title="Developer">
              <Building className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="truncate font-medium text-primary/80">{project.developer.name}</span>
            </div>
          )}
          {project.completionDate && (
            <div className="flex items-center gap-2" title="Expected Completion">
              <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="truncate font-medium text-primary/80">
                {new Date(project.completionDate).getFullYear()}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
