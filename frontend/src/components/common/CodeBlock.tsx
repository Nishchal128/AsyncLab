import React from 'react';
import Editor from '@monaco-editor/react';
import type { editor } from 'monaco-editor';

interface CodeBlockProps {
    code: string;
    language?: string;
    editable?: boolean;
    onChange?: (value: string | undefined) => void;
    height?: string;
    onEditorMount?: (editor: editor.IStandaloneCodeEditor) => void;
}

const CodeBlock: React.FC<CodeBlockProps> = ({
    code,
    language = 'javascript',
    editable = false,
    onChange,
    height = '200px',
    onEditorMount,
}) => {
    if (!editable) {
        return (
            <div className="code-block">
                <pre>
                    <code>{code}</code>
                </pre>
            </div>
        );
    }

    return (
        <div className="monaco-editor-wrapper">
            <Editor
                height={height}
                defaultLanguage={language}
                value={code}
                onChange={onChange}
                onMount={(mountedEditor) => onEditorMount?.(mountedEditor)}
                theme="vs-dark"
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    formatOnPaste: true,
                    formatOnType: true,
                }}
            />
        </div>
    );
};

export default CodeBlock;
