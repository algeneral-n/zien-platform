import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";

export default function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(createPageUrl('Landing'), { replace: true });
  }, [navigate]);

  return null;
}