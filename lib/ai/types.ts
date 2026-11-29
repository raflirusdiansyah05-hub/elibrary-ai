export interface EmbeddingProvider {
  readonly model: string
  readonly searchThreshold: number
  embedQuery(query: string): Promise<number[]>
  embedDocuments(title: string, chunks: string[]): Promise<number[][]>
}
