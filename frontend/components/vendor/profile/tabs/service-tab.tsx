import type { VendorService } from "@/data/vendor-data";
import ServiceGridVendor from "../service-grid-vendor";

type ServicesTabProps = {
  services: VendorService[];
  onSendEnquiry?: (service: VendorService) => void;
};

export default function ServicesTab({
  services,
  onSendEnquiry,
}: ServicesTabProps) {
  return (
    <div className="p-6">
      
      <ServiceGridVendor services={services} onSendEnquiry={onSendEnquiry} />
    </div>
  );
}
