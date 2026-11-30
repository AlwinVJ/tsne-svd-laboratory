import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock, Tex } from "@/components/site/Math";
import { Container } from "@/components/site/Primitives";

describe("UI Components & Responsiveness", () => {
  it("renders Container with responsive max-width max-w-[1440px]", () => {
    const { container } = render(
      <Container className="test-custom">
        <p>Content</p>
      </Container>,
    );
    const div = container.firstElementChild;
    expect(div).toHaveClass("max-w-[1440px]");
    expect(div).toHaveClass("test-custom");
  });

  it("renders CodeBlock with title, language badge, and no placeholder badge", () => {
    render(
      <CodeBlock
        title="tsne_demo.py"
        language="python"
        code={`import numpy as np\nprint("Hello t-SNE")`}
      />,
    );

    expect(screen.getByText("tsne_demo.py")).toBeInTheDocument();
    expect(screen.getByText("python")).toBeInTheDocument();
    expect(screen.queryByText(/placeholder/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy code/i })).toBeInTheDocument();
  });

  it("copies code to clipboard on button click and displays visual feedback", async () => {
    const testCode = "import numpy as np\nA = np.array([[1, 2], [3, 4]])";
    const writeTextMock = vi.fn().mockResolvedValue(undefined);

    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<CodeBlock title="svd_test.py" code={testCode} />);

    const copyBtn = screen.getByRole("button", { name: /copy code/i });
    expect(copyBtn).toHaveTextContent("Copy");

    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(testCode);
      expect(screen.getByText("Copied!")).toBeInTheDocument();
    });
  });

  it("renders Tex display equations with accessibility attributes and overflow protection", () => {
    const { container } = render(<Tex expr="A = U \Sigma V^{\top}" display />);
    const region = container.querySelector('[role="region"]');
    expect(region).toBeInTheDocument();
    expect(region).toHaveAttribute("aria-label", "Mathematical formula");
    expect(region).toHaveClass("overflow-x-auto");
  });

  it("renders inline Tex expressions within span elements", () => {
    const { container } = render(<Tex expr="\sigma_i" />);
    const span = container.querySelector("span");
    expect(span).toBeInTheDocument();
    expect(span?.querySelector(".katex")).toBeInTheDocument();
  });
});
