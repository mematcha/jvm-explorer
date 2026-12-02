import { useMemo, useState, type FormEvent } from 'react';
import { useStore } from '../stores/appStore';

interface TreeDir {
  kind: 'dir';
  name: string;
  path: string;
  children: TreeNode[];
}

interface TreeFile {
  kind: 'file';
  name: string;
  path: string;
}

type TreeNode = TreeDir | TreeFile;

function buildTree(paths: string[]): TreeNode[] {
  const root: TreeDir = { kind: 'dir', name: '', path: '', children: [] };

  for (const filePath of paths) {
    const parts = filePath.split('/');
    let current = root;
    parts.forEach((part, index) => {
      const path = parts.slice(0, index + 1).join('/');
      const isFile = index === parts.length - 1;
      let child = current.children.find((node) => node.name === part && node.kind === (isFile ? 'file' : 'dir'));
      if (!child) {
        child = isFile
          ? { kind: 'file', name: part, path }
          : { kind: 'dir', name: part, path, children: [] };
        current.children.push(child);
      }
      if (child.kind === 'dir') current = child;
    });
  }

  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((node) => {
      if (node.kind === 'dir') sortNodes(node.children);
    });
  };
  sortNodes(root.children);
  return root.children;
}

export function FileTree() {
  const files = useStore((s) => s.files);
  const activePath = useStore((s) => s.activePath);
  const openFile = useStore((s) => s.openFile);
  const addClass = useStore((s) => s.addClass);
  const tree = useMemo(() => buildTree(files.map((file) => file.path)), [files]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onAdd = (event: FormEvent) => {
    event.preventDefault();
    const result = addClass(draft);
    if (result) {
      setError(result);
      return;
    }
    setDraft('');
    setError(null);
  };

  return (
    <div className="file-tree">
      <div className="file-tree-list" role="tree" aria-label="Project files">
        {tree.map((node) => (
          <TreeRow
            key={node.path}
            node={node}
            depth={0}
            activePath={activePath}
            collapsed={collapsed}
            onToggle={(path) => setCollapsed((state) => ({ ...state, [path]: !state[path] }))}
            onOpen={openFile}
          />
        ))}
      </div>
      <form className="file-tree-add" onSubmit={onAdd}>
        <label htmlFor="new-class">New class</label>
        <input
          id="new-class"
          value={draft}
          placeholder="demo.Point"
          spellCheck={false}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit">Add</button>
        {error && <p className="file-tree-error">{error}</p>}
      </form>
    </div>
  );
}

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={expanded ? 'file-tree-chevron expanded' : 'file-tree-chevron'}
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path
        d="M6 4.2 10 8 6 11.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TreeRow({
  node,
  depth,
  activePath,
  collapsed,
  onToggle,
  onOpen,
}: {
  node: TreeNode;
  depth: number;
  activePath: string;
  collapsed: Record<string, boolean>;
  onToggle: (path: string) => void;
  onOpen: (path: string) => void;
}) {
  const pad = { paddingLeft: `${0.55 + depth * 0.85}rem` };

  if (node.kind === 'dir') {
    const isCollapsed = collapsed[node.path] === true;
    return (
      <div role="treeitem" aria-expanded={!isCollapsed}>
        <button type="button" className="file-tree-row" style={pad} onClick={() => onToggle(node.path)}>
          <Chevron expanded={!isCollapsed} />
          <span className="file-tree-name">{node.name}</span>
        </button>
        {!isCollapsed &&
          node.children.map((child) => (
            <TreeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              activePath={activePath}
              collapsed={collapsed}
              onToggle={onToggle}
              onOpen={onOpen}
            />
          ))}
      </div>
    );
  }

  return (
    <div role="treeitem" aria-selected={node.path === activePath}>
      <button
        type="button"
        className={node.path === activePath ? 'file-tree-row active' : 'file-tree-row'}
        style={pad}
        onClick={() => onOpen(node.path)}
      >
        <span className="file-tree-chevron" aria-hidden="true" />
        <span className="file-tree-name">{node.name}</span>
      </button>
    </div>
  );
}
