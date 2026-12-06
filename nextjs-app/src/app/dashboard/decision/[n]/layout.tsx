import { Suspense } from "react";

// The page reads the decision number from the URL (useParams), which must stream inside a Suspense boundary.
export default function DecisionLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
