import { Link, useNavigate } from "react-router-dom";
import { Folder, ArrowRight, FolderPlus } from "lucide-react";
import { useCollectionsStore } from "../../collections/store/collections-store";

export function DashboardCollectionsGrid() {
  const navigate = useNavigate();
  const collections = useCollectionsStore((state) => state.collections);
  const setSelectedCollectionId = useCollectionsStore(
    (state) => state.setSelectedCollectionId,
  );

  const displayCollections = collections.slice(0, 4);

  function handleOpenCollection(id: string) {
    setSelectedCollectionId(id);
    navigate("/collections");
  }

  return (
    <div className="rounded-xl border border-border bg-background p-4 shadow-2xs space-y-3 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <Folder className="size-4 text-blue-500" />
            <h3 className="text-xs font-bold text-foreground">
              API Collections
            </h3>
          </div>
          <Link
            to="/collections"
            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <span>Manage All</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        {displayCollections.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No collections yet. Group your API endpoints into collections.
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {displayCollections.map((col) => {
              const reqCount =
                col.requests.length +
                col.folders.reduce((acc, f) => acc + f.requests.length, 0);

              return (
                <div
                  key={col.id}
                  onClick={() => handleOpenCollection(col.id)}
                  className="group flex items-center justify-between py-2 px-1 hover:bg-muted/30 rounded cursor-pointer transition-colors text-xs"
                >
                  <div className="min-w-0 mr-2">
                    <span className="font-semibold text-foreground truncate block">
                      {col.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground truncate block">
                      {col.folders.length} folders • {reqCount} requests
                    </span>
                  </div>

                  <ArrowRight className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-border">
        <Link
          to="/collections"
          className="flex items-center justify-center gap-1 rounded-lg bg-muted/60 hover:bg-muted py-2 text-xs font-semibold text-foreground transition-colors"
        >
          <FolderPlus className="size-3.5" />
          <span>New Collection</span>
        </Link>
      </div>
    </div>
  );
}
