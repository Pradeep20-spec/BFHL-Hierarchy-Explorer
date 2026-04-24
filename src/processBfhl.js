function isValidEdgeFormat(entry) {
  return /^[A-Z]->[A-Z]$/.test(entry);
}

function detectCycle(nodes, adjacency) {
  const color = new Map();
  for (const node of nodes) {
    color.set(node, 0);
  }

  function dfs(node) {
    color.set(node, 1);
    const neighbors = adjacency.get(node) || [];

    for (const next of neighbors) {
      if (!nodes.has(next)) {
        continue;
      }
      const state = color.get(next);
      if (state === 1) {
        return true;
      }
      if (state === 0 && dfs(next)) {
        return true;
      }
    }

    color.set(node, 2);
    return false;
  }

  for (const node of nodes) {
    if (color.get(node) === 0 && dfs(node)) {
      return true;
    }
  }

  return false;
}

function buildTree(root, adjacency, nodeSet) {
  function buildNode(node) {
    const children = (adjacency.get(node) || []).filter((child) => nodeSet.has(child));
    const subtree = {};

    for (const child of children) {
      subtree[child] = buildNode(child);
    }

    return subtree;
  }

  return {
    [root]: buildNode(root)
  };
}

function calculateDepth(root, adjacency, nodeSet) {
  function dfs(node) {
    const children = (adjacency.get(node) || []).filter((child) => nodeSet.has(child));
    if (children.length === 0) {
      return 1;
    }

    let maxDepth = 0;
    for (const child of children) {
      maxDepth = Math.max(maxDepth, dfs(child));
    }

    return 1 + maxDepth;
  }

  return dfs(root);
}

function extractConnectedComponents(nodes, edges, firstSeen) {
  const undirected = new Map();
  for (const node of nodes) {
    undirected.set(node, []);
  }

  for (const edge of edges) {
    undirected.get(edge.from).push(edge.to);
    undirected.get(edge.to).push(edge.from);
  }

  const sortedNodes = [...nodes].sort((a, b) => {
    const ai = firstSeen.get(a) ?? Number.MAX_SAFE_INTEGER;
    const bi = firstSeen.get(b) ?? Number.MAX_SAFE_INTEGER;
    if (ai !== bi) {
      return ai - bi;
    }
    return a.localeCompare(b);
  });

  const visited = new Set();
  const components = [];

  for (const node of sortedNodes) {
    if (visited.has(node)) {
      continue;
    }

    const stack = [node];
    const componentNodes = new Set();
    visited.add(node);

    while (stack.length > 0) {
      const current = stack.pop();
      componentNodes.add(current);

      for (const next of undirected.get(current) || []) {
        if (!visited.has(next)) {
          visited.add(next);
          stack.push(next);
        }
      }
    }

    components.push(componentNodes);
  }

  return components;
}

function processBfhlData(data, identity) {
  const invalidEntries = [];
  const duplicateEdges = [];

  const seenEdgeSet = new Set();
  const duplicateEdgeSet = new Set();

  const childToParent = new Map();
  const acceptedEdges = [];
  const nodeFirstSeen = new Map();

  for (let i = 0; i < data.length; i += 1) {
    const raw = data[i];
    const normalized = typeof raw === "string" ? raw.trim() : "";

    if (!isValidEdgeFormat(normalized)) {
      invalidEntries.push(normalized);
      continue;
    }

    const [parent, child] = normalized.split("->");

    if (parent === child) {
      invalidEntries.push(normalized);
      continue;
    }

    if (seenEdgeSet.has(normalized)) {
      if (!duplicateEdgeSet.has(normalized)) {
        duplicateEdgeSet.add(normalized);
        duplicateEdges.push(normalized);
      }
      continue;
    }

    seenEdgeSet.add(normalized);

    if (childToParent.has(child) && childToParent.get(child) !== parent) {
      continue;
    }

    if (!childToParent.has(child)) {
      childToParent.set(child, parent);
    }

    acceptedEdges.push({
      from: parent,
      to: child,
      label: normalized,
      index: i
    });

    if (!nodeFirstSeen.has(parent)) {
      nodeFirstSeen.set(parent, i);
    }
    if (!nodeFirstSeen.has(child)) {
      nodeFirstSeen.set(child, i);
    }
  }

  const nodes = new Set();
  const adjacency = new Map();

  for (const edge of acceptedEdges) {
    nodes.add(edge.from);
    nodes.add(edge.to);

    if (!adjacency.has(edge.from)) {
      adjacency.set(edge.from, []);
    }
    adjacency.get(edge.from).push(edge.to);

    if (!adjacency.has(edge.to)) {
      adjacency.set(edge.to, []);
    }
  }

  const components = extractConnectedComponents(nodes, acceptedEdges, nodeFirstSeen);
  const hierarchies = [];

  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = "";
  let largestDepth = 0;

  for (const componentNodes of components) {
    const nodeList = [...componentNodes];

    const incomingInComponent = new Set();
    for (const edge of acceptedEdges) {
      if (componentNodes.has(edge.from) && componentNodes.has(edge.to)) {
        incomingInComponent.add(edge.to);
      }
    }

    const roots = nodeList
      .filter((node) => !incomingInComponent.has(node))
      .sort((a, b) => a.localeCompare(b));

    const root = roots.length > 0 ? roots[0] : [...nodeList].sort((a, b) => a.localeCompare(b))[0];

    const hasCycle = detectCycle(componentNodes, adjacency);

    if (hasCycle) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      totalCycles += 1;
      continue;
    }

    const tree = buildTree(root, adjacency, componentNodes);
    const depth = calculateDepth(root, adjacency, componentNodes);

    hierarchies.push({
      root,
      tree,
      depth
    });

    totalTrees += 1;

    if (
      depth > largestDepth ||
      (depth === largestDepth && (largestTreeRoot === "" || root.localeCompare(largestTreeRoot) < 0))
    ) {
      largestDepth = depth;
      largestTreeRoot = root;
    }
  }

  return {
    user_id: `${identity.fullName}_${identity.dob}`,
    email_id: identity.email,
    college_roll_number: identity.roll,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  };
}

module.exports = {
  processBfhlData
};
