import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
import { createPortal } from "react-dom";

interface Props {
    children: React.ReactNode;
    text: string;
    maxWidth?: number; // px
    offset?: number; // space between trigger and tooltip
    className?: string;
}

const Tooltip = ({ children, text, maxWidth = 280, offset = 8, className = "" }: Props) => {
    const triggerRef = useRef<HTMLElement | null>(null);
    const tipRef = useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState<React.CSSProperties>({ left: 0, top: 0, transform: "translateX(0)" });
    const [renderReady, setRenderReady] = useState(false);

    // create container for portal once in client
    useEffect(() => {
        setRenderReady(typeof window !== "undefined" && !!document.body);
    }, []);

    // Positioning logic
    useLayoutEffect(() => {
        if (!visible || !triggerRef.current || !tipRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const tipRect = tipRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Preferred place: above trigger. If not enough space, place below.
        const placeAbove = triggerRect.top >= tipRect.height + offset + 8;
        const top = placeAbove
            ? window.scrollY + triggerRect.top - tipRect.height - offset
            : window.scrollY + triggerRect.bottom + offset;

        // Center horizontally to trigger
        let left = window.scrollX + triggerRect.left + triggerRect.width / 2 - tipRect.width / 2;

        // Keep inside viewport with small margins
        const margin = 8;
        if (left < margin + window.scrollX) left = margin + window.scrollX;
        if (left + tipRect.width > vw + window.scrollX - margin) left = vw + window.scrollX - tipRect.width - margin;

        // small horizontal translate arrow centering (not required if arrow absent)
        const transform = "translateX(0)";

        setStyle({
            top,
            left,
            transform,
            maxWidth: `${maxWidth}px`,
        });
    }, [visible, maxWidth, offset]);

    // Recalculate on resize/scroll
    useEffect(() => {
        if (!visible) return;
        const handle = () => {
            if (triggerRef.current && tipRef.current) {
                // force re-layout
                setStyle((s) => ({ ...s }));
            }
        };
        window.addEventListener("resize", handle);
        window.addEventListener("scroll", handle, true);
        return () => {
            window.removeEventListener("resize", handle);
            window.removeEventListener("scroll", handle, true);
        };
    }, [visible]);

    // keyboard accessibility: show on focus
    const onShow = () => setVisible(true);
    const onHide = () => setVisible(false);

    // Render tooltip content in portal to avoid clipping by overflow:hidden parents
    const tooltipNode = renderReady
        ? createPortal(
            <div
                ref={tipRef}
                role="tooltip"
                aria-hidden={!visible}
                className={`pointer-events-none z-[9999] fixed px-2 py-1 text-xs text-white bg-slate-800 rounded shadow-lg transition-opacity duration-150 ${visible ? "opacity-100" : "opacity-0"} ${className}`}
                style={{
                    position: "absolute",
                    top: style.top,
                    left: style.left,
                    transform: style.transform,
                    maxWidth: style.maxWidth,
                    whiteSpace: "normal",
                    wordBreak: "break-word",
                    boxSizing: "border-box",
                }}
            >
                {text}
            </div>,
            document.body
        )
        : null;

    // clone child to attach event handlers and ref
    const child: any = React.Children.only(children) as React.ReactElement;
    const childProps: any = {
        ref: (node: HTMLElement) => {
            // preserve existing ref if present
            const { ref } = child as any;
            triggerRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref && typeof ref === "object") ref.current = node;
        },
        onMouseEnter: (e: React.MouseEvent) => {
            onShow();
            if (child.props.onMouseEnter) child.props.onMouseEnter(e);
        },
        onMouseLeave: (e: React.MouseEvent) => {
            onHide();
            if (child.props.onMouseLeave) child.props.onMouseLeave(e);
        },
        onFocus: (e: React.FocusEvent) => {
            onShow();
            if (child.props.onFocus) child.props.onFocus(e);
        },
        onBlur: (e: React.FocusEvent) => {
            onHide();
            if (child.props.onBlur) child.props.onBlur(e);
        },
        "aria-describedby": visible ? "tooltip" : undefined,
    };

    return (
        <>
            {React.cloneElement(child, childProps)}
            {tooltipNode}
        </>
    );
};

export default Tooltip;