import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { createPageUrl } from "../../utils";

export default function ActionButton({
  functionName,
  payload,
  navigateToPage,
  params,
  onSuccess,
  onError,
  children,
  variant = "default",
  size,
  className,
  disabled,
}) {
  const [loading, setLoading] = React.useState(false);

  const handleClick = async () => {
    if (loading) return;
    try {
      setLoading(true);
      let result = null;

      if (functionName) {
        const res = await base44.functions.invoke(functionName, payload || {});
        result = res?.data;
      }

      if (navigateToPage) {
        const url = createPageUrl(
          params && Object.keys(params || {}).length
            ? `${navigateToPage}?${new URLSearchParams(params).toString()}`
            : navigateToPage
        );
        window.location.href = url;
      }

      if (onSuccess) onSuccess(result);
    } catch (err) {
      if (onError) onError(err);
      else console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleClick} variant={variant} size={size} className={className} disabled={disabled || loading}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </Button>
  );
}