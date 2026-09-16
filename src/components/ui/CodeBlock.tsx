import { ScrollView, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing } from '../../theme';

export type Token = { text: string; color?: string; italic?: boolean };

/**
 * Tokenizer minimal (mots-clés, chaînes, commentaires, nombres) — pas un
 * vrai parseur JS/TSX, juste assez pour qu'un exemple de code ne soit plus
 * un bloc de texte entièrement monochrome. `react-syntax-highlighter` (la
 * lib la plus connue) dépend d'une version de React bien plus ancienne que
 * React 19 utilisé ici, d'où ce tokenizer maison plutôt qu'une dépendance
 * fragile.
 */
const TOKEN_PATTERN =
  /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b(?:const|let|var|function|return|import|from|export|default|if|else|new|class|extends|async|await|void|interface|type|typeof|for|while|switch|case|break|continue|try|catch|finally|throw|as|of|in|null|true|false|undefined|this|super)\b)|(\b\d+(?:\.\d+)?\b)/g;

export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  TOKEN_PATTERN.lastIndex = 0;
  while ((match = TOKEN_PATTERN.exec(code))) {
    if (match.index > lastIndex) {
      tokens.push({ text: code.slice(lastIndex, match.index) });
    }

    const [full, comment1, comment2, string, keyword, number] = match;
    if (comment1 || comment2) tokens.push({ text: full, color: colors.muted, italic: true });
    else if (string) tokens.push({ text: full, color: colors.success });
    else if (keyword) tokens.push({ text: full, color: colors.accent });
    else if (number) tokens.push({ text: full, color: colors.brand });

    lastIndex = match.index + full.length;
  }

  if (lastIndex < code.length) tokens.push({ text: code.slice(lastIndex) });

  return tokens;
}

/** Bloc de code en lecture seule, coloré et défilant horizontalement (jamais de retour à la ligne forcé). */
export function CodeBlock({ content }: { content: string }) {
  const tokens = tokenize(content);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
      <Text style={styles.text}>
        {tokens.map((token, index) => (
          <Text
            key={index}
            style={{ color: token.color ?? colors.text, fontStyle: token.italic ? 'italic' : 'normal' }}
          >
            {token.text}
          </Text>
        ))}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  text: {
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 20,
    padding: spacing.md,
  },
});
