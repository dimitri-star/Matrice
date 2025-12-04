import { Card } from "@/components/ui/card";
import { FileText } from "lucide-react";

const ZonageSummary = () => {
  return (
    <div className="space-y-6">
      <Card className="p-12 shadow-md border-primary/20 bg-gradient-to-br from-white to-primary-light/20">
        <div className="text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium text-foreground mb-2">En cours de création</p>
          <p className="text-sm">
            Cette fonctionnalité sera bientôt disponible
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ZonageSummary;

