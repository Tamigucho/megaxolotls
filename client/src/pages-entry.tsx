import { createRoot } from "react-dom/client";
import PagesPreview from "./PagesPreview";

// Keep the Pages preview independent from tRPC, OAuth, and Web3 providers.
createRoot(document.getElementById("root")!).render(<PagesPreview />);
